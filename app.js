
const keywordInput = document.getElementById("keyword");
const stateFilter = document.getElementById("stateFilter");
const gradeFilter = document.getElementById("gradeFilter");
const statusFilter = document.getElementById("statusFilter");
const resetButton = document.getElementById("resetButton");
const resultsGrid = document.getElementById("resultsGrid");
const resultCount = document.getElementById("resultCount");

const matchButton = document.getElementById("matchButton");
const matchResults = document.getElementById("matchResults");

function getValue(id) {
  const element = document.getElementById(id);
  return element ? element.value.trim() : "";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, function (character) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return entities[character];
  });
}

function safeURL(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "#";
  } catch {
    return "#";
  }
}

function getAvailability(program) {
  const status = String(program.status || "").toLowerCase();

  if (
    status.includes("closed") ||
    status.includes("passed") ||
    status.includes("expired")
  ) {
    return "closed";
  }

  if (
    status.includes("open") ||
    status.includes("accepting applications")
  ) {
    return "open";
  }

  return "check";
}

function getAvailabilityLabel(availability) {
  if (availability === "open") return "Open";
  if (availability === "closed") return "Closed";
  return "Check Availability";
}

/* ---------------------------------
   SCHOLARSHIP SEARCH AND FILTER
---------------------------------- */

function renderResults() {
  if (!resultsGrid || !resultCount) return;

  const programs = window.scholarships || [];

  const keyword = keywordInput ? keywordInput.value.trim().toLowerCase() : "";
  const selectedState = stateFilter ? stateFilter.value : "";
  const selectedGrade = gradeFilter ? gradeFilter.value : "";
  const selectedStatus = statusFilter ? statusFilter.value : "";

  const filtered = programs.filter(function (program) {
    const searchableText = [
      program.name,
      program.category,
      program.state,
      program.award,
      program.deadline,
      program.status,
      program.eligibility,
      program.source
    ].join(" ").toLowerCase();

    const matchesKeyword =
      !keyword || searchableText.includes(keyword);

    const matchesState =
      !selectedState || program.state === selectedState;

    const matchesGrade =
      !selectedGrade ||
      (program.grades || []).includes(selectedGrade);

    const matchesStatus =
      !selectedStatus ||
      getAvailability(program) === selectedStatus;

    return (
      matchesKeyword &&
      matchesState &&
      matchesGrade &&
      matchesStatus
    );
  });

  resultCount.textContent =
    `${filtered.length} of ${programs.length} programs found`;

  if (filtered.length === 0) {
    resultsGrid.innerHTML = `
      <div class="no-results">
        <h3>No matching programs found</h3>
        <p>Try another keyword or reset your filters.</p>
      </div>
    `;
    return;
  }

  resultsGrid.innerHTML = filtered.map(function (program) {
    const grades = (program.grades || [])
      .map(function (grade) {
        return grade === "College" ? "College" : "Grade " + grade;
      })
      .join(", ");

    const availability = getAvailability(program);
    const url = safeURL(program.url);

    return `
      <article class="resource-card">
        <div class="card-tags">
          <span class="tag">${escapeHTML(program.category)}</span>
          <span class="tag">${escapeHTML(program.state)}</span>
          <span class="tag status-tag ${availability}">
            ${getAvailabilityLabel(availability)}
          </span>
        </div>

        <h3>${escapeHTML(program.name)}</h3>

        <p class="award">
          Award: ${escapeHTML(program.award)}
        </p>

        <p>
          <strong>Education level:</strong>
          ${escapeHTML(grades)}
        </p>

        <p>
          <strong>Eligibility:</strong>
          ${escapeHTML(program.eligibility)}
        </p>

        <p>
          <strong>Deadline:</strong>
          ${escapeHTML(program.deadline)}
        </p>

        <p class="status">${escapeHTML(program.status)}</p>

        <p class="muted">
          Information source: ${escapeHTML(program.source)}
        </p>

        <a href="${escapeHTML(url)}"
           target="_blank"
           rel="noopener noreferrer">
          Visit Official Resource →
        </a>
      </article>
    `;
  }).join("");
}

if (keywordInput) keywordInput.addEventListener("input", renderResults);
if (stateFilter) stateFilter.addEventListener("change", renderResults);
if (gradeFilter) gradeFilter.addEventListener("change", renderResults);
if (statusFilter) statusFilter.addEventListener("change", renderResults);

if (resetButton) {
  resetButton.addEventListener("click", function () {
    if (keywordInput) keywordInput.value = "";
    if (stateFilter) stateFilter.value = "";
    if (gradeFilter) gradeFilter.value = "";
    if (statusFilter) statusFilter.value = "";
    renderResults();
  });
}

/* ---------------------------------
   PERSONALIZED SCHOLARSHIP FINDER
---------------------------------- */

function getStudentProfile() {
  return {
    state: getValue("profileState"),
    grade: getValue("profileGrade"),
    gpa: getValue("profileGPA"),
    major: getValue("profileMajor"),
    need: getValue("profileNeed"),
    citizenship: getValue("profileCitizenship"),
    collegePlan: getValue("profileCollegePlan"),
    rank: getValue("profileRank"),
    njResident: getValue("profileNJResident"),
    njbest: getValue("profileNJBEST")
  };
}

function isNewJerseyStudent(profile) {
  return (
    profile.state === "New Jersey" ||
    profile.njResident === "Yes"
  );
}

function getRankNumber(rank) {
  if (rank === "Top 5%") return 5;
  if (rank === "Top 10%") return 10;
  if (rank === "Top 15%") return 15;
  return null;
}

function addIssue(issues, issue) {
  if (!issues.includes(issue)) {
    issues.push(issue);
  }
}

function evaluateProgram(program, profile) {
  const text = String(program.eligibility || "").toLowerCase();
  const id = String(program.id || "");
  const grades = program.grades || [];

  const reasons = [];
  const warnings = [];
  let excluded = false;

  function reject(reason) {
    excluded = true;
    addIssue(reasons, reason);
  }

  function warn(reason) {
    addIssue(warnings, reason);
  }

  /* Education level */
  if (profile.grade && grades.length && !grades.includes(profile.grade)) {
    reject("Your current education level does not match this program.");
  }

  /* New Jersey residency */
  const requiresNJ =
    text.includes("new jersey resident") ||
    text.includes("new jersey residents") ||
    id === "nj-stars" ||
    id === "nj-stars-ii" ||
    id === "nj-tuition-aid-grant" ||
    id === "garden-state-guarantee" ||
    id === "nj-governor-urban" ||
    id === "njbest-529" ||
    id === "nj-governor-vocations";

  if (requiresNJ) {
    if (profile.njResident === "No" || profile.state === "Other") {
      reject("This program requires New Jersey residency.");
    } else if (
      profile.njResident !== "Yes" &&
      profile.state !== "New Jersey"
    ) {
      warn("Confirm New Jersey residency requirements.");
    }
  }

  /* Citizenship and eligible status */
  const requiresEligibleStatus =
    text.includes("citizenship") ||
    text.includes("eligible-status") ||
    text.includes("eligible status") ||
    id === "federal-pell-grant" ||
    id === "federal-work-study";

  if (requiresEligibleStatus) {
    if (
      profile.citizenship === "Other" ||
      profile.citizenship === "Other Status"
    ) {
      reject("Your selected status may not meet federal or program eligibility rules.");
    } else if (!profile.citizenship) {
      warn("Confirm citizenship or eligible immigration status.");
    } else {
      warn("Verify the exact citizenship or eligible-status rules with the provider.");
    }
  }

  /* GPA requirements */
  const gpa = profile.gpa === "" ? null : Number(profile.gpa);

  if (
    id === "coca-cola-scholars" ||
    id === "nj-governor-urban"
  ) {
    if (gpa !== null && gpa < 3.0) {
      reject("This program lists a minimum GPA of 3.0.");
    } else if (gpa === null) {
      warn("Enter your unweighted GPA to check the minimum GPA requirement.");
    }
  }

  if (id === "jack-kent-cooke-college") {
    if (gpa !== null && gpa < 3.75) {
      reject("The listed minimum GPA for this scholarship is 3.75.");
    } else if (gpa === null) {
      warn("A minimum unweighted GPA of 3.75 is listed.");
    }
  }

  /* Class rank */
  if (id === "nj-stars") {
    const rank = getRankNumber(profile.rank);

    if (profile.rank === "Other") {
      reject("NJ STARS requires a class rank within the top 15%.");
    } else if (rank === null) {
      warn("Confirm whether your class rank is within the top 15%.");
    }
  }

  if (id === "nj-governor-urban") {
    const rank = getRankNumber(profile.rank);

    if (profile.rank === "Other") {
      reject("The Governor's Urban Scholarship lists a top 5% class-rank requirement.");
    } else if (rank === null || rank > 5) {
      warn("This program lists a top 5% class-rank requirement.");
    }
  }

  /* NJBEST account */
  if (id === "njbest-529") {
    if (profile.njbest === "No") {
      reject("An eligible NJBEST 529 account is required.");
    } else if (profile.njbest !== "Yes") {
      warn("Confirm whether you are the beneficiary of an eligible NJBEST 529 account.");
    }
  }

  /* College plan */
  if (id === "nj-stars-ii") {
    if (profile.collegePlan === "Four-Year") {
      warn("This program requires prior NJ STARS participation and an associate degree before transfer.");
    } else if (profile.collegePlan !== "Two-Year") {
      warn("This program is intended for eligible NJ STARS students transferring from a county college.");
    }
  }

  if (id === "garden-state-guarantee") {
    if (profile.collegePlan === "Two-Year") {
      reject("This program is for eligible students attending participating public four-year colleges.");
    } else if (!profile.collegePlan) {
      warn("Confirm that your college is a participating New Jersey public four-year institution.");
    }
  }

  if (id === "jack-kent-cooke-college") {
    if (profile.collegePlan === "Two-Year") {
      reject("This scholarship is for students planning to attend a four-year college.");
    } else if (profile.collegePlan !== "Four-Year") {
      warn("Confirm your plan to attend an accredited four-year college.");
    }
  }

  /* Financial need */
  const needBased =
    text.includes("financial need") ||
    text.includes("need-based") ||
    text.includes("need based") ||
    id === "federal-pell-grant" ||
    id === "federal-work-study" ||
    id === "nj-tuition-aid-grant" ||
    id === "garden-state-guarantee" ||
    id === "jack-kent-cooke-college";

  if (needBased) {
    if (
      profile.need === "No" ||
      profile.need === "I do not need financial assistance"
    ) {
      warn("This opportunity considers financial need. Your financial eligibility may be limited.");
    } else if (!profile.need) {
      warn("Financial need has not been confirmed.");
    }
  }

  /* Major or field of study */
  if (id === "nj-governor-vocations") {
    if (
      profile.major &&
      profile.major !== "Undecided" &&
      !["Construction", "Engineering"].includes(profile.major)
    ) {
      warn("This scholarship is for eligible construction-related education programs. Confirm whether your intended program qualifies.");
    } else {
      warn("Confirm that your intended program is construction-related and meets the provider's requirements.");
    }
  }

  /* Program-specific requirements that cannot be confirmed from this profile */
  if (id === "nj-governor-urban") {
    warn("You must also live in one of the program's designated municipalities.");
  }

  if (id === "nj-stars") {
    warn("Additional course, residency, and enrollment requirements apply.");
  }

  if (id === "nj-stars-ii") {
    warn("Prior NJ STARS participation and an eligible associate degree are required.");
  }

  if (id === "nj-tuition-aid-grant") {
    warn("An eligible New Jersey college, enrollment status, and financial-aid application are required.");
  }

  if (id === "garden-state-guarantee") {
    warn("Income limits and participating-college requirements apply.");
  }

  if (id === "federal-work-study") {
    warn("You must attend a participating college and receive a work-study award.");
  }

  if (id === "nj-governor-vocations") {
    warn("Additional program, school, and applicant eligibility requirements apply.");
  }

  if (id === "coca-cola-scholars") {
    warn("Confirm the program's citizenship, leadership, and application requirements.");
  }

  if (id === "jack-kent-cooke-college") {
    warn("Test-score, financial-need, and other application requirements must also be checked.");
  }

  if (id === "njbest-529") {
    warn("The account, beneficiary, and qualified-use rules must be confirmed.");
  }

  if (
    id === "careeronestop" ||
    id === "collegeboard-bigfuture"
  ) {
    warn("This is a search directory. Individual scholarships have separate eligibility requirements.");
  }

  if (id === "ns hss-pathfinder") {
    warn("Confirm the degree type and current application requirements.");
  }

  return {
    excluded,
    reasons,
    warnings
  };
}

function getMatchCategory(evaluation) {
  if (evaluation.excluded) {
    return "Not a Match";
  }

  return "Potential Match — Verify Requirements";
}

function renderMatches() {
  if (!matchResults) return;

  const profile = getStudentProfile();

  if (!profile.state || !profile.grade) {
    matchResults.innerHTML = `
      <div class="no-results">
        <h4>Complete Required Information</h4>
        <p>Please select your state and education level before searching.</p>
      </div>
    `;
    return;
  }

  const programs = window.scholarships || [];

  if (programs.length === 0) {
    matchResults.innerHTML = `
      <div class="no-results">
        <h4>No scholarship data found</h4>
        <p>Please check that scholarships.js is loaded correctly.</p>
      </div>
    `;
    return;
  }

  const evaluated = programs.map(function (program) {
    return {
      program,
      evaluation: evaluateProgram(program, profile)
    };
  });

  const matches = evaluated.filter(function (item) {
    return !item.evaluation.excluded;
  });

  const excludedCount = evaluated.length - matches.length;

  matches.sort(function (a, b) {
    return a.program.name.localeCompare(b.program.name);
  });

  if (matches.length === 0) {
    matchResults.innerHTML = `
      <div class="no-results">
        <h4>No potential matches found</h4>
        <p>Try reviewing your profile information or searching the full directory.</p>
      </div>
    `;
    return;
  }

  const cards = matches.map(function (item) {
    const program = item.program;
    const evaluation = item.evaluation;
    const url = safeURL(program.url);

    const warningsHTML = evaluation.warnings.length
      ? `
        <p><strong>Items to verify:</strong></p>
        <ul>
          ${evaluation.warnings.map(function (warning) {
            return `<li>${escapeHTML(warning)}</li>`;
          }).join("")}
        </ul>
      `
      : "";

    return `
      <article class="match-card">
        <span class="match-label">
          ${getMatchCategory(evaluation)}
        </span>

        <h5>${escapeHTML(program.name)}</h5>

        <p><strong>Category:</strong> ${escapeHTML(program.category)}</p>
        <p><strong>Potential award:</strong> ${escapeHTML(program.award)}</p>
        <p><strong>Deadline:</strong> ${escapeHTML(program.deadline)}</p>
        <p><strong>Eligibility:</strong> ${escapeHTML(program.eligibility)}</p>

        ${warningsHTML}

        <a href="${escapeHTML(url)}"
           target="_blank"
           rel="noopener noreferrer">
          Check Official Requirements →
        </a>
      </article>
    `;
  }).join("");

  matchResults.innerHTML = `
    <h4>${matches.length} Potential Matches Found</h4>

    <p class="match-notice">
      ${excludedCount} programs were excluded based on information in your profile.
      Potential matches are not confirmed awards. Review every requirement with the official provider.
    </p>

    ${cards}
  `;
}

if (matchButton) {
  matchButton.addEventListener("click", renderMatches);
}

/* Initial page load */
renderResults();
