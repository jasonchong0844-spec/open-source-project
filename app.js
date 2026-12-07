const keywordInput = document.getElementById("keyword");
const stateFilter = document.getElementById("stateFilter");
const gradeFilter = document.getElementById("gradeFilter");
const statusFilter = document.getElementById("statusFilter");
const resetButton = document.getElementById("resetButton");
const resultsGrid = document.getElementById("resultsGrid");
const resultCount = document.getElementById("resultCount");
const matchButton = document.getElementById("matchButton");
const matchResults = document.getElementById("matchResults");
const matcher = window.StudentAidMatcher;

function getValue(id) {
  const element = document.getElementById(id);
  return element ? element.value.trim() : "";
}

function getStudentProfile() {
  return {
    state: getValue("profileState"),
    grade: getValue("profileGrade"),
    gradYear: getValue("profileGradYear"),
    gpa: getValue("profileGPA"),
    major: getValue("profileMajor"),
    need: getValue("profileNeed"),
    citizenship: getValue("profileCitizenship"),
    collegePlan: getValue("profileCollegePlan"),
    rank: getValue("profileRank"),
    njResident: getValue("profileNJResident"),
    njHighSchool: getValue("profileNJHighSchool"),
    njbest: getValue("profileNJBEST")
  };
}

function escapeHTML(value) {
  return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, function (character) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[character];
  });
}

function safeURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "#";
  } catch (error) {
    return "#";
  }
}

function getAvailabilityLabel(value) {
  if (value === "open") return "Open";
  if (value === "closed") return "Closed";
  return "Check availability";
}

function renderResults() {
  if (!resultsGrid || !resultCount) return;
  const programs = window.scholarships || [];
  const keyword = keywordInput ? keywordInput.value.trim().toLowerCase() : "";
  const state = stateFilter ? stateFilter.value : "";
  const grade = gradeFilter ? gradeFilter.value : "";
  const status = statusFilter ? statusFilter.value : "";

  const filtered = programs.filter(function (program) {
    const searchable = [
      program.name, program.category, program.state, program.award,
      program.deadline, program.status, program.eligibility, program.source
    ].join(" ").toLowerCase();

    return (!keyword || searchable.includes(keyword)) &&
      (!state || program.state === state) &&
      (!grade || (program.grades || []).includes(grade)) &&
      (!status || matcher.getAvailability(program) === status);
  });

  resultCount.textContent = filtered.length + " of " + programs.length + " programs found";
  if (!filtered.length) {
    resultsGrid.innerHTML = '<div class="no-results"><h3>No matching programs found</h3><p>Try another keyword or reset your filters.</p></div>';
    return;
  }

  resultsGrid.innerHTML = filtered.map(function (program) {
    const gradeLabels = (program.grades || []).map(function (gradeValue) {
      return gradeValue === "College" ? "College" : "Grade " + gradeValue;
    }).join(", ");
    const availability = matcher.getAvailability(program);
    const sourceLink = program.sourceUrl
      ? '<a href="' + escapeHTML(safeURL(program.sourceUrl)) + '" target="_blank" rel="noopener noreferrer">Source details</a>'
      : "";

    return '<article class="resource-card">' +
      '<div class="card-tags">' +
      '<span class="tag">' + escapeHTML(program.category) + '</span>' +
      '<span class="tag">' + escapeHTML(program.state) + '</span>' +
      '<span class="tag status-tag ' + availability + '">' + getAvailabilityLabel(availability) + '</span>' +
      '</div>' +
      '<h3>' + escapeHTML(program.name) + '</h3>' +
      '<p class="award">Award: ' + escapeHTML(program.award) + '</p>' +
      '<p><strong>Education level:</strong> ' + escapeHTML(gradeLabels) + '</p>' +
      '<p><strong>Eligibility:</strong> ' + escapeHTML(program.eligibility) + '</p>' +
      '<p><strong>Deadline:</strong> ' + escapeHTML(program.deadline) + '</p>' +
      '<p class="status">' + escapeHTML(program.status) + '</p>' +
      '<p class="muted">Information source: ' + escapeHTML(program.source) + '</p>' +
      '<p class="muted">Last checked: ' + escapeHTML(program.lastVerified || "Not listed") + '</p>' +
      sourceLink +
      '<a href="' + escapeHTML(safeURL(program.url)) + '" target="_blank" rel="noopener noreferrer">Visit official resource →</a>' +
      '</article>';
  }).join("");
}

function renderWarnings(warnings) {
  if (!warnings || !warnings.length) {
    return '<p class="muted">No additional profile-based warning was identified. This is not a guarantee of eligibility.</p>';
  }
  return '<p><strong>Items to verify:</strong></p><ul class="verification-list">' +
    warnings.map(function (warning) {
      return "<li>" + escapeHTML(warning) + "</li>";
    }).join("") +
    "</ul>";
}

function renderPotentialCard(item, label) {
  const program = item.program;
  const sourceLink = program.sourceUrl
    ? '<a href="' + escapeHTML(safeURL(program.sourceUrl)) + '" target="_blank" rel="noopener noreferrer">Source details</a>'
    : "";

  return '<article class="match-card">' +
    '<span class="match-label">' + escapeHTML(label || "Potential Match — Verify Requirements") + '</span>' +
    '<span class="tag status-tag ' + item.availability + '">' + getAvailabilityLabel(item.availability) + '</span>' +
    '<h5>' + escapeHTML(program.name) + '</h5>' +
    '<p><strong>Category:</strong> ' + escapeHTML(program.category) + '</p>' +
    '<p><strong>Potential award:</strong> ' + escapeHTML(program.award) + '</p>' +
    '<p><strong>Deadline:</strong> ' + escapeHTML(program.deadline) + '</p>' +
    '<p><strong>Eligibility:</strong> ' + escapeHTML(program.eligibility) + '</p>' +
    renderWarnings(item.evaluation.warnings) +
    sourceLink +
    '<a href="' + escapeHTML(safeURL(program.url)) + '" target="_blank" rel="noopener noreferrer">Check official requirements →</a>' +
    '</article>';
}

function renderClosedCard(item) {
  const program = item.program;
  return '<article class="match-card">' +
    '<span class="match-label">Application Closed — Past Deadline</span>' +
    '<h5>' + escapeHTML(program.name) + '</h5>' +
    '<p><strong>Deadline:</strong> ' + escapeHTML(program.deadline) + '</p>' +
    '<p><strong>Eligibility:</strong> ' + escapeHTML(program.eligibility) + '</p>' +
    '<p>This opportunity is shown for reference and is not counted as a current potential match. Check the official provider for the next application cycle.</p>' +
    '<a href="' + escapeHTML(safeURL(program.url)) + '" target="_blank" rel="noopener noreferrer">Check the next application cycle →</a>' +
    '</article>';
}

function renderExcludedCard(item) {
  const program = item.program;
  const reasons = item.evaluation.reasons.map(function (reason) {
    return "<li>" + escapeHTML(reason) + "</li>";
  }).join("");
  return '<article class="match-card">' +
    '<span class="match-label">Does Not Match Selected Profile</span>' +
    '<h5>' + escapeHTML(program.name) + '</h5>' +
    '<p><strong>Reason:</strong></p><ul class="verification-list">' + reasons + '</ul>' +
    '<a href="' + escapeHTML(safeURL(program.url)) + '" target="_blank" rel="noopener noreferrer">Review official requirements →</a>' +
    '</article>';
}

function renderDirectoryCard(program) {
  return '<article class="match-card">' +
    '<span class="match-label">Search Directory — Not an Individual Award</span>' +
    '<h5>' + escapeHTML(program.name) + '</h5>' +
    '<p>' + escapeHTML(program.eligibility) + '</p>' +
    '<p><strong>Award and eligibility:</strong> Vary by the individual scholarships listed in the directory.</p>' +
    '<a href="' + escapeHTML(safeURL(program.url)) + '" target="_blank" rel="noopener noreferrer">Search this directory →</a>' +
    '</article>';
}

function renderSection(title, description, items, renderCard, emptyText) {
  return '<section class="match-section">' +
    '<h4>' + escapeHTML(title) + ' (' + items.length + ')</h4>' +
    '<p class="match-notice">' + escapeHTML(description) + '</p>' +
    (items.length ? items.map(renderCard).join("") : '<p class="muted">' + escapeHTML(emptyText) + '</p>') +
    '</section>';
}

function renderMatches() {
  if (!matchResults || !matcher) return;
  const profile = getStudentProfile();
  const result = matcher.matchPrograms(window.scholarships || [], profile);

  if (result.error) {
    matchResults.innerHTML = '<div class="no-results"><h4>Check your information</h4><p>' + escapeHTML(result.error) + '</p></div>';
    return;
  }

  const summary = '<div class="match-summary">' +
    '<div><strong>' + result.matches.length + '</strong><span>Potential matches</span></div>' +
    '<div><strong>' + result.future.length + '</strong><span>Future college options</span></div>' +
    '<div><strong>' + result.closed.length + '</strong><span>Closed applications</span></div>' +
    '</div>';

  matchResults.innerHTML =
    '<h4>Your Preliminary Results</h4>' +
    summary +
    '<p class="match-notice">A potential match means no definite conflict was found using the information entered. It is not a confirmed eligibility decision or an award. Check every requirement with the official provider.</p>' +
    (profile.major ? '<p class="match-notice">Your selected major (' + escapeHTML(profile.major) + ') is displayed in your profile but is not used to exclude or rank programs because this directory does not yet contain verified major-specific restrictions.</p>' : '') +
    renderSection("Potential Scholarship and Aid Matches",
      "These programs do not have a definite conflict with the profile information entered. Review the warnings on each card before applying.",
      result.matches, function (item) { return renderPotentialCard(item); },
      "No current potential matches were found. Review the other sections and the full directory.") +
    renderSection("Future College Opportunities",
      "These programs are generally available after you enroll in college or meet later-year requirements. They are listed separately from awards for current high-school students.",
      result.future, function (item) { return renderPotentialCard(item, "Future Opportunity — Verify Later Requirements"); },
      "No future college-only opportunities are listed for this profile.") +
    renderSection("Does Not Match the Selected Profile",
      "At least one profile detail conflicts with a listed requirement. This is a screening result, not an official decision.",
      result.excluded, renderExcludedCard,
      "No programs were excluded based on the information entered.") +
    renderSection("Closed or Past-Deadline Opportunities",
      "These programs are retained for reference but are not counted as current potential matches.",
      result.closed, renderClosedCard,
      "No closed programs are listed.") +
    renderSection("Scholarship Search Directories",
      "These websites help you find additional scholarships. They are databases, not individual scholarships or confirmed awards.",
      result.directories, renderDirectoryCard,
      "No search directories are listed.");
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
if (matchButton) matchButton.addEventListener("click", renderMatches);
renderResults();
