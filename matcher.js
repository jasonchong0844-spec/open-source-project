(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.StudentAidMatcher = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const rankPercent = { "Top 5%": 5, "Top 10%": 10, "Top 15%": 15 };

  function getAvailability(program, now) {
    const currentTime = now instanceof Date ? now.getTime() : Date.now();
    if (program.deadlineAt) {
      const deadline = Date.parse(program.deadlineAt);
      if (Number.isFinite(deadline) && currentTime > deadline) return "closed";
    }
    const status = String(program.status || "").toLowerCase();
    if (/(closed|passed|expired)/.test(status)) return "closed";
    if (status === "open" || /accepting applications/.test(status)) return "open";
    return "check";
  }

  function isSearchDirectory(program) {
    return program.category === "Scholarship Search" ||
      ["careeronestop", "collegeboard-bigfuture"].includes(program.id);
  }

  function evaluateProgram(program, profile, options) {
    const req = program.requirements || {};
    const settings = options || {};
    const reasons = [];
    const warnings = [];
    let excluded = false;
    function add(list, value) { if (!list.includes(value)) list.push(value); }
    function reject(value) { excluded = true; add(reasons, value); }
    function warn(value) { add(warnings, value); }

    if (!settings.future && profile.grade && Array.isArray(program.grades) &&
        program.grades.length && !program.grades.includes(String(profile.grade))) {
      reject("The listed education level does not include your current grade.");
    }

    if (Array.isArray(req.graduationYears) && req.graduationYears.length) {
      if (!profile.gradYear || profile.gradYear === "Other") {
        warn("Select your expected high school graduation year to verify this cycle's class-year requirement.");
      } else if (!req.graduationYears.map(String).includes(String(profile.gradYear))) {
        reject("This application cycle is limited to a different high school graduating class.");
      }
    }

    if (typeof req.minGPA === "number") {
      const gpa = profile.gpa === "" ? null : Number(profile.gpa);
      if (gpa === null || !Number.isFinite(gpa)) {
        warn("Enter your unweighted GPA to check the listed minimum of " + req.minGPA.toFixed(2) + ".");
      } else if (gpa < req.minGPA) {
        reject("The listed minimum unweighted GPA is " + req.minGPA.toFixed(2) + ".");
      }
    }

    if (typeof req.maxRankPercent === "number") {
      const rank = rankPercent[profile.rank];
      if (profile.rank === "Other") {
        reject("Your selected class rank is outside the required top " + req.maxRankPercent + "%.");
      } else if (rank === undefined) {
        warn("Confirm that your class rank is within the top " + req.maxRankPercent + "%.");
      } else if (rank > req.maxRankPercent) {
        reject("The listed class-rank requirement is within the top " + req.maxRankPercent + "%.");
      }
    }

    if (req.usCitizenOnly) {
      if (!profile.citizenship) {
        warn("Confirm U.S. citizenship. This program requires applicants to be U.S. citizens.");
      } else if (profile.citizenship !== "US Citizen") {
        reject("The provider requires U.S. citizenship; permanent-resident or other status does not meet this listed rule.");
      }
    } else if (req.federalAidEligibleStatus) {
      if (!profile.citizenship || profile.citizenship === "Other" ||
          profile.citizenship === "Other Eligible Status") {
        warn("Confirm that your citizenship or immigration category is specifically eligible under the provider's federal-aid rules.");
      }
    }

    if (req.requiresNJResidency) {
      const livesInNJ = profile.state === "New Jersey" || profile.njResident === "Yes";
      const NJHighSchoolPath = profile.njHighSchool === "Yes";
      if (profile.state === "New Jersey" && profile.njResident === "No") {
        warn("Your state and New Jersey residency answers conflict. Confirm your legal residency status.");
      } else if (!livesInNJ && !NJHighSchoolPath &&
          profile.njResident === "No" && profile.njHighSchool === "No") {
        reject("The profile indicates that you do not meet the New Jersey residency or listed New Jersey high-school pathway.");
      } else if (!livesInNJ && !NJHighSchoolPath) {
        warn("Confirm New Jersey residency. Some HESAA programs also recognize a qualifying New Jersey high-school attendance and graduation pathway.");
      } else if (!livesInNJ && NJHighSchoolPath) {
        warn("Confirm the full New Jersey high-school pathway requirements, including attendance for at least three years and graduation in New Jersey.");
      }
    }

    if (req.requiredCollegePlan) {
      if (!profile.collegePlan || profile.collegePlan === "Undecided" ||
          profile.collegePlan === "Already Enrolled") {
        warn("Confirm that your college or enrollment plan meets the " + req.requiredCollegePlan + " requirement.");
      } else if (profile.collegePlan !== req.requiredCollegePlan) {
        reject("This program requires a " + req.requiredCollegePlan + " college plan.");
      }
    }

    if (Array.isArray(req.allowedCollegePlans) && req.allowedCollegePlans.length) {
      if (!profile.collegePlan || profile.collegePlan === "Undecided" ||
          profile.collegePlan === "Already Enrolled") {
        warn("Confirm that your college or enrollment plan meets this program's enrollment requirements.");
      } else if (!req.allowedCollegePlans.includes(profile.collegePlan)) {
        reject("Your selected college plan does not match the program's enrollment requirements.");
      }
    }

    if (req.njStarsCountyCollege) {
      if (profile.collegePlan === "Four-Year") {
        reject("NJ STARS requires enrollment at the student's local New Jersey county college after high school.");
      } else if (profile.collegePlan !== "Two-Year") {
        warn("NJ STARS is intended for students enrolling at their local New Jersey county college.");
      }
    }

    if (req.requiresNJBESTAccount) {
      if (profile.njbest === "No") {
        reject("An eligible NJBEST 529 account is required.");
      } else if (profile.njbest !== "Yes") {
        warn("Confirm that you are the beneficiary of an eligible NJBEST 529 account.");
      }
    }

    if (req.financialNeedConsidered) {
      if (profile.need === "No") {
        warn("Financial need is considered. The provider or FAFSA determines financial eligibility; this profile answer is not an official determination.");
      } else if (!profile.need || profile.need === "Unknown") {
        warn("Financial need has not been confirmed. Review the provider's financial criteria.");
      }
    }

    if (req.constructionRelated) {
      warn("This opportunity is limited to eligible women and students of color pursuing construction-related programs. Review the provider's criteria directly.");
    }

    (program.verificationNotes || []).forEach(warn);
    return { excluded: excluded, reasons: reasons, warnings: warnings };
  }

  function matchPrograms(programs, profile, now) {
    if (!profile.state || !profile.grade) return { error: "Select your state and education level before searching." };
    if (profile.gpa !== "") {
      const gpa = Number(profile.gpa);
      if (!Number.isFinite(gpa) || gpa < 0 || gpa > 4) {
        return { error: "Enter a valid unweighted GPA between 0.00 and 4.00." };
      }
    }

    const directories = [];
    const evaluated = [];
    (programs || []).forEach(function (program) {
      if (isSearchDirectory(program)) {
        directories.push(program);
        return;
      }
      const future = profile.grade === "12" && program.futureForHighSchoolSeniors === true;
      evaluated.push({
        program: program,
        evaluation: evaluateProgram(program, profile, { future: future }),
        availability: getAvailability(program, now),
        future: future
      });
    });

    const closed = evaluated.filter(function (item) { return item.availability === "closed"; });
    const future = evaluated.filter(function (item) {
      return item.future && item.availability !== "closed" && !item.evaluation.excluded;
    });
    const matches = evaluated.filter(function (item) {
      return !item.future && item.availability !== "closed" && !item.evaluation.excluded;
    });
    const excluded = evaluated.filter(function (item) {
      return item.availability !== "closed" && !future.includes(item) &&
        (item.evaluation.excluded || item.future);
    });

    return {
      matches: matches,
      future: future,
      excluded: excluded,
      closed: closed,
      directories: directories,
      total: (programs || []).length
    };
  }

  return {
    getAvailability: getAvailability,
    isSearchDirectory: isSearchDirectory,
    evaluateProgram: evaluateProgram,
    matchPrograms: matchPrograms
  };
});
