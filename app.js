
const keywordInput = document.getElementById("keyword");
const stateFilter = document.getElementById("stateFilter");
const gradeFilter = document.getElementById("gradeFilter");
const statusFilter = document.getElementById("statusFilter");
const resetButton = document.getElementById("resetButton");
const resultsGrid = document.getElementById("resultsGrid");
const resultCount = document.getElementById("resultCount");

const profileState = document.getElementById("profileState");
const profileGrade = document.getElementById("profileGrade");
const profileGPA = document.getElementById("profileGPA");
const profileMajor = document.getElementById("profileMajor");
const profileNeed = document.getElementById("profileNeed");
const matchButton = document.getElementById("matchButton");
const matchResults = document.getElementById("matchResults");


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


function getPrograms() {
  return Array.isArray(window.scholarships)
    ? window.scholarships
    : [];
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


function getSafeURL(value) {
  try {
    const url = new URL(value);

    if (url.protocol === "https:") {
      return url.href;
    }
  } catch (error) {
    return "";
  }

  return "";
}


function renderResults() {
  const programs = getPrograms();

  if (
    !keywordInput ||
    !stateFilter ||
    !gradeFilter ||
    !statusFilter ||
    !resultsGrid ||
    !resultCount
  ) {
    return;
  }

  const keyword = keywordInput.value.trim().toLowerCase();
  const selectedState = stateFilter.value;
  const selectedGrade = gradeFilter.value;
  const selectedStatus = statusFilter.value;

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
        if (grade === "College") return "College";
        return "Grade " + grade;
      })
      .join(", ");

    const availability = getAvailability(program);
    const safeURL = getSafeURL(program.url);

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

        <p>
          <strong>Application status:</strong>
          ${escapeHTML(program.status)}
        </p>

        <p class="muted">
          Information source: ${escapeHTML(program.source)}
        </p>

        ${
          safeURL
            ? `<a href="${escapeHTML(safeURL)}" target="_blank" rel="noopener noreferrer">
                 Visit Official Resource →
               </a>`
            : `<p>Official website link is unavailable.</p>`
        }
      </article>
    `;
  }).join("");
}


// Extract a minimum GPA only when the program record states one clearly.
function getMinimumGPA(program) {
  const eligibility = String(program.eligibility || "");

  const patterns = [
    /minimum unweighted GPA of\s*([0-9]+(?:\.[0-9]+)?)/i,
    /at least a\s*([0-9]+(?:\.[0-9]+)?)\s*GPA/i,
    /at least\s*([0-9]+(?:\.[0-9]+)?)\s*GPA/i
  ];

  for (const pattern of patterns) {
    const match = eligibility.match(pattern);

    if (match) {
      return Number(match[1]);
    }
  }

  return null;
}


// Identify need-based programs only when the record provides evidence.
function isNeedBased(program) {
  const description = [
    program.category,
    program.name,
    program.eligibility
  ].join(" ").toLowerCase();

  return (
    description.includes("need-based") ||
    description.includes("financial need") ||
    description.includes("pell grant") ||
    description.includes("work-study") ||
    description.includes("tuition aid grant") ||
    description.includes("garden state guarantee")
  );
}


function getLocationMatch(program, selectedState) {
  if (!selectedState) return true;

  if (program.state === "Nationwide") return true;

  if (selectedState === "New Jersey") {
    return program.state === "New Jersey";
  }

  return false;
}


function getGradeMatch(program, selectedGrade) {
  if (!selectedGrade) return true;

  return Array.isArray(program.grades) &&
    program.grades.includes(selectedGrade);
}


function getMatchReason(program, profile) {
  const reasons = [];

  if (program.state === "Nationwide") {
    reasons.push("Nationwide program");
  } else {
    reasons.push("Location matches");
  }

  reasons.push("Education level matches");

  const minimumGPA = getMinimumGPA(program);

  if (minimumGPA !== null && profile.gpa !== null) {
    if (profile.gpa >= minimumGPA) {
      reasons.push(`Entered GPA meets the listed ${minimumGPA} minimum`);
    } else {
      reasons.push(`Entered GPA is below the listed ${minimumGPA} minimum`);
    }
  } else if (minimumGPA !== null) {
    reasons.push(`Minimum GPA listed: ${minimumGPA}`);
  } else {
    reasons.push("No specific GPA minimum recorded");
  }

  if (profile.major && profile.major !== "Undecided") {
    if (
      Array.isArray(program.majors) &&
      program.majors.length > 0
    ) {
      if (program.majors.includes(profile.major)) {
        reasons.push("Major matches program data");
      } else {
        reasons.push("Major is not listed as a match");
      }
    } else {
      reasons.push("Major restrictions are not specified in this record");
    }
  }

  if (profile.need === "Yes" && isNeedBased(program)) {
    reasons.push("Financial-need focus identified");
  }

  if (profile.need === "No" && !isNeedBased(program)) {
    reasons.push("No financial-need requirement identified in this record");
  }

  return reasons;
}


function getMatchScore(program, profile) {
  let score = 50;

  if (program.state === "Nationwide") {
    score += 5;
  }

  const minimumGPA = getMinimumGPA(program);

  if (minimumGPA !== null && profile.gpa !== null) {
    if (profile.gpa >= minimumGPA) {
      score += 20;
    } else {
      score -= 25;
    }
  }

  if (
    profile.major &&
    profile.major !== "Undecided" &&
    Array.isArray(program.majors) &&
    program.majors.length > 0
  ) {
    score += program.majors.includes(profile.major) ? 15 : -15;
  }

  if (profile.need === "Yes" && isNeedBased(program)) {
    score += 10;
  }

  if (profile.need === "No" && !isNeedBased(program)) {
    score += 5;
  }

  if (getAvailability(program) === "closed") {
    score -= 20;
  }

  return score;
}


function findMatches() {
  if (
    !profileState ||
    !profileGrade ||
    !profileGPA ||
    !profileMajor ||
    !profileNeed ||
    !matchResults
  ) {
    return;
  }

  const selectedState = profileState.value;
  const selectedGrade = profileGrade.value;
  const gpaValue = profileGPA.value.trim();
  const selectedMajor = profileMajor.value;
  const selectedNeed = profileNeed.value;

  if (!selectedState || !selectedGrade) {
    matchResults.innerHTML = `
      <div class="no-results">
        <h4>More information needed</h4>
        <p>Please select your state and education level.</p>
      </div>
    `;

    return;
  }

  let gpa = null;

  if (gpaValue !== "") {
    gpa = Number(gpaValue);

    if (!Number.isFinite(gpa) || gpa < 0 || gpa > 4) {
      matchResults.innerHTML = `
        <div class="no-results">
          <h4>Invalid GPA</h4>
          <p>Enter an unweighted GPA between 0.0 and 4.0.</p>
        </div>
      `;

      return;
    }
  }

  const profile = {
    state: selectedState,
    grade: selectedGrade,
    gpa: gpa,
    major: selectedMajor,
    need: selectedNeed
  };

  const programs = getPrograms();

  const matches = programs
    .filter(function (program) {
      return (
        getLocationMatch(program, profile.state) &&
        getGradeMatch(program, profile.grade)
      );
    })
    .map(function (program) {
      return {
        program: program,
        score: getMatchScore(program, profile),
        reasons: getMatchReason(program, profile)
      };
    })
    .sort(function (a, b) {
      return b.score - a.score;
    });

  if (matches.length === 0) {
    matchResults.innerHTML = `
      <div class="no-results">
        <h4>No potential matches found</h4>
        <p>
          Try a different education level or location.
          You can also browse all programs below.
        </p>
      </div>
    `;

    return;
  }

  const cards = matches.map(function (item) {
    const program = item.program;
    const availability = getAvailability(program);
    const safeURL = getSafeURL(program.url);

    return `
      <article class="match-card">
        <span class="match-label">
          ${getAvailabilityLabel(availability)}
        </span>

        <h5>${escapeHTML(program.name)}</h5>

        <p>
          <strong>Award:</strong>
          ${escapeHTML(program.award)}
        </p>

        <p>
          <strong>Why it appeared:</strong>
          ${escapeHTML(item.reasons.join(" · "))}
        </p>

        <p>
          <strong>Deadline:</strong>
          ${escapeHTML(program.deadline)}
        </p>

        <p>
          <strong>Eligibility:</strong>
          ${escapeHTML(program.eligibility)}
        </p>

        ${
          safeURL
            ? `<a href="${escapeHTML(safeURL)}" target="_blank" rel="noopener noreferrer">
                 Check Official Requirements →
               </a>`
            : ""
        }
      </article>
    `;
  }).join("");

  matchResults.innerHTML = `
    <h4>${matches.length} Potential Matches Found</h4>

    <p class="match-notice">
      These results are preliminary matches based on the information
      currently stored in the directory. They do not confirm eligibility.
      Closed programs are shown for reference and are not currently
      presented as open opportunities.
    </p>

    ${cards}
  `;
}


// Search and filter events
if (keywordInput) {
  keywordInput.addEventListener("input", renderResults);
}

if (stateFilter) {
  stateFilter.addEventListener("change", renderResults);
}

if (gradeFilter) {
  gradeFilter.addEventListener("change", renderResults);
}

if (statusFilter) {
  statusFilter.addEventListener("change", renderResults);
}

if (resetButton) {
  resetButton.addEventListener("click", function () {
    keywordInput.value = "";
    stateFilter.value = "";
    gradeFilter.value = "";
    statusFilter.value = "";

    renderResults();
  });
}


// Personalized finder event
if (matchButton) {
  matchButton.addEventListener("click", findMatches);
}


// Initial page rendering
renderResults();
