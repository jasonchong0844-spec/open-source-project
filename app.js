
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

function safeURL(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : "#";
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
    status === "open" ||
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

function renderResults() {
  const programs = window.scholarships || [];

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

function getMinimumGPA(program) {
  const text = String(program.eligibility || "");

  const patterns = [
    /at least\s+(?:a\s+)?(\d(?:\.\d{1,2})?)\s*(?:unweighted\s+)?GPA/i,
    /minimum\s+(?:unweighted\s+)?GPA\s+(?:of\s+)?(\d(?:\.\d{1,2})?)/i,
    /GPA\s+of\s+(\d(?:\.\d{1,2})?)\s+or higher/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return Number(match[1]);
  }

  return null;
}

function findMatches() {
  const programs = window.scholarships || [];

  const state = profileState.value;
  const grade = profileGrade.value;
  const gpaValue = profileGPA.value.trim();
  const major = profileMajor.value;
  const need = profileNeed.value;

  matchResults.innerHTML = "";

  if (!state || !grade) {
    matchResults.innerHTML = `
      <p>Please select your state and education level first.</p>
    `;
    return;
  }

  let gpa = null;

  if (gpaValue !== "") {
    gpa = Number(gpaValue);

    if (!Number.isFinite(gpa) || gpa < 0 || gpa > 4) {
      matchResults.innerHTML = `
        <p>Please enter a valid unweighted GPA between 0.0 and 4.0.</p>
      `;
      return;
    }
  }

  const matches = [];

  programs.forEach(function (program) {
    const grades = program.grades || [];

    const isNationwide = program.state === "Nationwide";
    const isStateMatch =
      state === "New Jersey"
        ? isNationwide || program.state === "New Jersey"
        : isNationwide;

    if (!isStateMatch || !grades.includes(grade)) return;

    const minimumGPA = getMinimumGPA(program);

    if (minimumGPA !== null && gpa !== null && gpa < minimumGPA) {
      return;
    }

    let score = 0;
    const reasons = [];

    if (program.state === state) {
      score += 3;
      reasons.push("Location matches your selected state");
    } else if (isNationwide) {
      score += 2;
      reasons.push("Available nationwide");
    }

    score += 3;
    reasons.push("Education level matches");

    if (minimumGPA !== null) {
      if (gpa !== null) {
        score += 2;
        reasons.push("Your GPA meets the stated minimum");
      } else {
        reasons.push("GPA requirement needs to be checked");
      }
    }

    const eligibilityText =
      String(program.eligibility || "").toLowerCase();

    const needBased =
      eligibilityText.includes("need-based") ||
      eligibilityText.includes("financial need");

    if (need === "Yes" && needBased) {
      score += 2;
      reasons.push("Program mentions financial need");
    }

    const supportedMajors = program.majors || [];

    if (
      major &&
      major !== "Other" &&
      major !== "Undecided" &&
      supportedMajors.some(function (item) {
        return String(item).toLowerCase() === major.toLowerCase();
      })
    ) {
      score += 2;
      reasons.push("Major matches program data");
    }

    if (
      major &&
      major !== "Other" &&
      major !== "Undecided" &&
      supportedMajors.length === 0
    ) {
      reasons.push("Major-specific eligibility has not been recorded");
    }

    matches.push({
      program,
      score,
      reasons,
      minimumGPA
    });
  });

  matches.sort(function (a, b) {
    const statusOrder = {
      open: 0,
      check: 1,
      closed: 2
    };

    const statusDifference =
      statusOrder[getAvailability(a.program)] -
      statusOrder[getAvailability(b.program)];

    return statusDifference || b.score - a.score;
  });

  if (matches.length === 0) {
    matchResults.innerHTML = `
      <h4>No potential matches found</h4>
      <p>Try changing your profile information. This does not mean you are ineligible for every scholarship.</p>
    `;
    return;
  }

  matchResults.innerHTML = `
    <h4>${matches.length} Potential Matches</h4>
    <p class="match-notice">
      These are preliminary matches based on the information currently
      stored in the database. They are not confirmed eligibility decisions.
      Some requirements, including citizenship, residency, income,
      and GPA, may need separate verification.
    </p>
    ${matches.map(function (item) {
      const program = item.program;
      const availability = getAvailability(program);

      return `
        <article class="match-card">
          <span class="match-label">
            ${getAvailabilityLabel(availability)}
          </span>

          <h5>${escapeHTML(program.name)}</h5>

          <p><strong>Award:</strong> ${escapeHTML(program.award)}</p>

          <p><strong>Deadline:</strong> ${escapeHTML(program.deadline)}</p>

          <p><strong>Why it appeared:</strong>
            ${escapeHTML(item.reasons.join("; "))}
          </p>

          <p><strong>Eligibility:</strong>
            ${escapeHTML(program.eligibility)}
          </p>

          <a href="${escapeHTML(safeURL(program.url))}"
             target="_blank"
             rel="noopener noreferrer">
            Check Official Requirements →
          </a>
        </article>
      `;
    }).join("")}
  `;
}

keywordInput.addEventListener("input", renderResults);
stateFilter.addEventListener("change", renderResults);
gradeFilter.addEventListener("change", renderResults);
statusFilter.addEventListener("change", renderResults);

resetButton.addEventListener("click", function () {
  keywordInput.value = "";
  stateFilter.value = "";
  gradeFilter.value = "";
  statusFilter.value = "";
  renderResults();
});

matchButton.addEventListener("click", findMatches);

renderResults();
