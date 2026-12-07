
const keywordInput = document.getElementById("keyword");
const stateFilter = document.getElementById("stateFilter");
const gradeFilter = document.getElementById("gradeFilter");
const statusFilter = document.getElementById("statusFilter");
const resetButton = document.getElementById("resetButton");
const resultsGrid = document.getElementById("resultsGrid");
const resultCount = document.getElementById("resultCount");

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

// Do not assume a program is open unless its data explicitly confirms it.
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
        if (grade === "College") return "College";
        return "Grade " + grade;
      })
      .join(", ");

    const availability = getAvailability(program);

    return `
      <article class="resource-card">
        <div>
          <span class="tag">${escapeHTML(program.category)}</span>
          <span class="tag">${escapeHTML(program.state)}</span>
          <span class="tag">${getAvailabilityLabel(availability)}</span>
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

        <a href="${escapeHTML(program.url)}"
           target="_blank"
           rel="noopener noreferrer">
          Visit Official Resource →
        </a>
      </article>
    `;
  }).join("");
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

renderResults();
