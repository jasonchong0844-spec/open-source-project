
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
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, function (c) {
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c];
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
  if (/(closed|passed|expired)/.test(status)) return "closed";
  if (/(^open$|accepting applications)/.test(status)) return "open";
  return "check";
}

function getAvailabilityLabel(value) {
  if (value === "open") return "Open";
  if (value === "closed") return "Closed";
  return "Check Availability";
}

/* Search and filter the full directory. */
function renderResults() {
  if (!resultsGrid || !resultCount) return;
  const programs = window.scholarships || [];
  const keyword = keywordInput ? keywordInput.value.trim().toLowerCase() : "";
  const state = stateFilter ? stateFilter.value : "";
  const grade = gradeFilter ? gradeFilter.value : "";
  const status = statusFilter ? statusFilter.value : "";

  const filtered = programs.filter(function (p) {
    const searchable = [p.name,p.category,p.state,p.award,p.deadline,p.status,p.eligibility,p.source].join(" ").toLowerCase();
    return (!keyword || searchable.includes(keyword)) &&
      (!state || p.state === state) &&
      (!grade || (p.grades || []).includes(grade)) &&
      (!status || getAvailability(p) === status);
  });

  resultCount.textContent = filtered.length + " of " + programs.length + " programs found";
  if (!filtered.length) {
    resultsGrid.innerHTML = '<div class="no-results"><h3>No matching programs found</h3><p>Try another keyword or reset your filters.</p></div>';
    return;
  }

  resultsGrid.innerHTML = filtered.map(function (p) {
    const grades = (p.grades || []).map(function (g) {
      return g === "College" ? "College" : "Grade " + g;
    }).join(", ");
    const availability = getAvailability(p);
    return '<article class="resource-card">' +
      '<div class="card-tags"><span class="tag">' + escapeHTML(p.category) + '</span>' +
      '<span class="tag">' + escapeHTML(p.state) + '</span>' +
      '<span class="tag status-tag ' + availability + '">' + getAvailabilityLabel(availability) + '</span></div>' +
      '<h3>' + escapeHTML(p.name) + '</h3>' +
      '<p class="award">Award: ' + escapeHTML(p.award) + '</p>' +
      '<p><strong>Education level:</strong> ' + escapeHTML(grades) + '</p>' +
      '<p><strong>Eligibility:</strong> ' + escapeHTML(p.eligibility) + '</p>' +
      '<p><strong>Deadline:</strong> ' + escapeHTML(p.deadline) + '</p>' +
      '<p class="status">' + escapeHTML(p.status) + '</p>' +
      '<p class="muted">Information source: ' + escapeHTML(p.source) + '</p>' +
      '<p class="muted">Last checked: ' + escapeHTML(p.lastVerified || "Not listed") + '</p>' +
      '<a href="' + escapeHTML(safeURL(p.url)) + '" target="_blank" rel="noopener noreferrer">Visit Official Resource →</a></article>';
  }).join("");
}

if (keywordInput) keywordInput.addEventListener("input", renderResults);
if (stateFilter) stateFilter.addEventListener("change", renderResults);
if (gradeFilter) gradeFilter.addEventListener("change", renderResults);
if (statusFilter) statusFilter.addEventListener("change", renderResults);
if (resetButton) resetButton.addEventListener("click", function () {
  if (keywordInput) keywordInput.value = "";
  if (stateFilter) stateFilter.value = "";
  if (gradeFilter) gradeFilter.value = "";
  if (statusFilter) statusFilter.value = "";
  renderResults();
});

/* Read the student's profile. */
function getStudentProfile() {
  return {
    state:getValue("profileState"),
    grade:getValue("profileGrade"),
    gpa:getValue("profileGPA"),
    major:getValue("profileMajor"),
    need:getValue("profileNeed"),
    citizenship:getValue("profileCitizenship"),
    collegePlan:getValue("profileCollegePlan"),
    rank:getValue("profileRank"),
    njResident:getValue("profileNJResident"),
    njbest:getValue("profileNJBEST")
  };
}

function addUnique(list, message) {
  if (!list.includes(message)) list.push(message);
}

function isSearchDirectory(p) {
  return p.category === "Scholarship Search" ||
    ["careeronestop","collegeboard-bigfuture"].includes(p.id);
}

/*
 * Only definite conflicts are excluded. Missing or uncertain information
 * remains a potential match with a clear verification warning.
 */
function evaluateProgram(p, profile) {
  const id = String(p.id || "");
  const text = String(p.eligibility || "").toLowerCase();
  const grades = Array.isArray(p.grades) ? p.grades : [];
  const reasons = [];
  const warnings = [];
  let excluded = false;

  function reject(message) {
    excluded = true;
    addUnique(reasons, message);
  }
  function warn(message) {
    addUnique(warnings, message);
  }

  if (profile.grade && grades.length && !grades.includes(profile.grade)) {
    reject("The listed education level does not include your current grade.");
  }

  const requiresNJ = p.state === "New Jersey" ||
    ["nj-stars","nj-stars-ii","nj-tuition-aid-grant","garden-state-guarantee",
     "nj-governor-urban","njbest-529","nj-governor-vocations"].includes(id);
  const isNJ = profile.state === "New Jersey" || profile.njResident === "Yes";
  const isOtherState = profile.state === "Other State" || profile.njResident === "No";

  if (requiresNJ) {
    if (isOtherState) reject("This program is limited to eligible New Jersey residents.");
    else if (!isNJ) warn("Confirm that you meet the New Jersey residency requirement.");
  }

  const statusReview = id === "coca-cola-scholars" ||
    text.includes("citizenship") || text.includes("eligible immigration status");
  if (statusReview) {
    if (!profile.citizenship) warn("Confirm the program's citizenship or eligible immigration-status rules.");
    else if (profile.citizenship !== "US Citizen") {
      warn("Your selected status needs to be checked against the provider's exact eligible-status rules.");
    }
  }

  const gpa = profile.gpa === "" ? null : Number(profile.gpa);
  const minimumGPA = {
    "coca-cola-scholars":3.0,
    "nj-governor-urban":3.0,
    "jack-kent-cooke-college":3.75,
    "ge-reagan-foundation":3.0,
    "nshss-pathfinder-two-year":3.0
  }[id];

  if (minimumGPA !== undefined) {
    if (gpa === null || !Number.isFinite(gpa)) {
      warn("Enter your unweighted GPA to check the listed minimum of " + minimumGPA.toFixed(2) + ".");
    } else if (gpa < minimumGPA) {
      reject("The listed minimum unweighted GPA is " + minimumGPA.toFixed(2) + ".");
    }
  }

  const rankPercent = {"Top 5%":5,"Top 10%":10,"Top 15%":15}[profile.rank];
  if (id === "nj-stars") {
    if (profile.rank === "Other" || (rankPercent !== undefined && rankPercent > 15)) {
      reject("NJ STARS lists a top-15% class-rank requirement.");
    } else if (rankPercent === undefined) {
      warn("Confirm whether your class rank is within the top 15%.");
    }
    warn("Additional course, residency, enrollment, and application requirements apply.");
  }

  if (id === "nj-governor-urban") {
    if (profile.rank === "Other") reject("The Governor's Urban Scholarship lists a top-5% class-rank requirement.");
    else if (rankPercent === undefined || rankPercent > 5) {
      warn("This program lists a top-5% class-rank requirement; confirm your exact class rank.");
    }
    warn("You must also live in one of the program's designated municipalities.");
  }

  if (id === "njbest-529") {
    if (profile.njbest === "No") reject("An eligible NJBEST 529 account is required.");
    else if (profile.njbest !== "Yes") warn("Confirm whether you are the beneficiary of an eligible NJBEST 529 account.");
    warn("Confirm account, beneficiary, and qualified-use rules with HESAA.");
  }

  if (id === "nj-stars-ii") {
    warn("Prior NJ STARS participation, associate-degree completion, and transfer-college eligibility must be confirmed.");
  }

  if (id === "garden-state-guarantee") {
    if (profile.collegePlan === "Two-Year") {
      reject("This program is for eligible students at participating New Jersey public four-year colleges.");
    } else warn("Participating-college, income, enrollment, and residency requirements apply.");
  }

  if (id === "jack-kent-cooke-college") {
    if (profile.collegePlan === "Two-Year") reject("This scholarship is for students planning to attend a four-year college.");
    else if (profile.collegePlan !== "Four-Year") warn("Confirm that you plan to attend an accredited four-year college.");
    warn("Financial-need, test-score, and other application requirements must also be checked.");
  }

  if (id === "federal-pell-grant") {
    warn("Final eligibility and award amount are determined through the FAFSA and federal student-aid rules.");
  }
  if (id === "federal-work-study") {
    warn("You must attend a participating college, qualify under federal rules, and receive a work-study award.");
  }
  if (id === "nj-tuition-aid-grant") {
    warn("An approved New Jersey college, enrollment status, financial-aid application, and state requirements apply.");
  }
  if (id === "nj-governor-vocations") {
    warn("This award is limited to eligible applicants in construction-related education; confirm all applicant and program requirements.");
  }
  if (id === "coca-cola-scholars") {
    warn("Leadership, service, graduation-year, college-enrollment, and application requirements must also be verified.");
  }
  if (id === "ge-reagan-foundation") {
    warn("Verify the graduation-year, U.S. citizenship, full-time four-year enrollment, and leadership requirements.");
  }
  if (id === "nshss-pathfinder-two-year") {
    if (profile.collegePlan === "Four-Year") reject("This Pathfinder award is specifically for students pursuing a two-year associate degree.");
    else if (profile.collegePlan !== "Two-Year") warn("This award requires a plan to attend a community college or pursue a two-year associate degree.");
    warn("Confirm the current application and graduation-year requirements with NSHSS Foundation.");
  }

  const needBased = /financial need|need-based|need based/.test(text) ||
    ["federal-pell-grant","federal-work-study","nj-tuition-aid-grant",
     "garden-state-guarantee","jack-kent-cooke-college"].includes(id);
  if (needBased && profile.need === "No") {
    warn("This opportunity considers financial need. Your financial eligibility may be limited.");
  } else if (needBased && (!profile.need || profile.need === "Unknown")) {
    warn("Financial need has not been confirmed; check the provider's financial criteria.");
  }

  return {excluded:excluded,reasons:reasons,warnings:warnings};
}

function renderPotentialCard(p, evaluation) {
  const warnings = evaluation.warnings.length
    ? "<p><strong>Items to verify:</strong></p><ul>" +
      evaluation.warnings.map(function (w) { return "<li>" + escapeHTML(w) + "</li>"; }).join("") + "</ul>"
    : "<p>No additional profile-based warning was identified. This is not a guarantee of eligibility.</p>";

  return '<article class="match-card">' +
    '<span class="match-label">Potential Match — Verify Requirements</span>' +
    '<h5>' + escapeHTML(p.name) + '</h5>' +
    '<p><strong>Category:</strong> ' + escapeHTML(p.category) + '</p>' +
    '<p><strong>Potential award:</strong> ' + escapeHTML(p.award) + '</p>' +
    '<p><strong>Deadline:</strong> ' + escapeHTML(p.deadline) + '</p>' +
    '<p><strong>Eligibility:</strong> ' + escapeHTML(p.eligibility) + '</p>' +
    warnings +
    '<a href="' + escapeHTML(safeURL(p.url)) + '" target="_blank" rel="noopener noreferrer">Check Official Requirements →</a></article>';
}

function renderMatches() {
  if (!matchResults) return;
  const profile = getStudentProfile();

  if (profile.major) {
    // Current records do not contain structured major restrictions, so major is not used to exclude programs.
  }

  if (!profile.state || !profile.grade) {
    matchResults.innerHTML = '<div class="no-results"><h4>Complete Required Information</h4><p>Select your state and education level before searching.</p></div>';
    return;
  }

  const programs = window.scholarships || [];
  if (!programs.length) {
    matchResults.innerHTML = '<div class="no-results"><h4>No scholarship data found</h4><p>Check that scholarships.js is loaded correctly.</p></div>';
    return;
  }

  const directories = programs.filter(isSearchDirectory);
  const evaluated = programs.filter(function (p) { return !isSearchDirectory(p); }).map(function (p) {
    return {program:p,evaluation:evaluateProgram(p,profile)};
  });
  const closed = evaluated.filter(function (item) {
    return getAvailability(item.program) === "closed";
  });
  const matches = evaluated.filter(function (item) {
    return !item.evaluation.excluded && getAvailability(item.program) !== "closed";
  });
  const excluded = evaluated.filter(function (item) {
    return item.evaluation.excluded && getAvailability(item.program) !== "closed";
  });

  const matchHTML = matches.map(function (item) {
    return renderPotentialCard(item.program,item.evaluation);
  }).join("");

  const closedHTML = closed.map(function (item) {
    return '<article class="match-card"><span class="match-label">Application Closed — Past Deadline</span>' +
      '<h5>' + escapeHTML(item.program.name) + '</h5>' +
      '<p><strong>Deadline:</strong> ' + escapeHTML(item.program.deadline) + '</p>' +
      '<p><strong>Eligibility:</strong> ' + escapeHTML(item.program.eligibility) + '</p>' +
      '<p>This opportunity is not currently counted as a potential match because its listed application period has ended. Check the official provider for the next cycle.</p>' +
      '<a href="' + escapeHTML(safeURL(item.program.url)) + '" target="_blank" rel="noopener noreferrer">Check Next Application Cycle →</a></article>';
  }).join("");

  const excludedHTML = excluded.map(function (item) {
    const reasons = item.evaluation.reasons.map(function (r) {
      return "<li>" + escapeHTML(r) + "</li>";
    }).join("");
    return '<article class="match-card"><span class="match-label">Does Not Match Selected Profile</span>' +
      '<h5>' + escapeHTML(item.program.name) + '</h5><p><strong>Reason:</strong></p><ul>' + reasons + '</ul>' +
      '<a href="' + escapeHTML(safeURL(item.program.url)) + '" target="_blank" rel="noopener noreferrer">Review Official Requirements →</a></article>';
  }).join("");

  const directoryHTML = directories.map(function (p) {
    return '<article class="match-card"><span class="match-label">Search Directory — Not an Individual Award</span>' +
      '<h5>' + escapeHTML(p.name) + '</h5><p>' + escapeHTML(p.eligibility) + '</p>' +
      '<p><strong>Award and eligibility:</strong> Vary by individual scholarship listed in the directory.</p>' +
      '<a href="' + escapeHTML(safeURL(p.url)) + '" target="_blank" rel="noopener noreferrer">Search the Directory →</a></article>';
  }).join("");

  matchResults.innerHTML =
    '<h4>' + matches.length + ' Potential Scholarship or Aid Matches</h4>' +
    '<p class="match-notice">A potential match means no definite conflict was found using the profile information provided. It does not mean you are eligible or will receive an award. Review all requirements with the official provider.</p>' +
    (matchHTML || "<p>No potential matches were found from the current program records.</p>") +
    '<h4>Not Matched to Your Current Profile (' + excluded.length + ')</h4>' +
    '<p class="match-notice">These programs have at least one profile detail that conflicts with a listed requirement. Review the official rules before ruling out an opportunity.</p>' +
    (excludedHTML || "<p>No programs were excluded based on the information provided.</p>") +
    '<h4>Closed or Past-Deadline Opportunities (' + closed.length + ')</h4>' +
    '<p class="match-notice">These opportunities are shown for reference only and are not counted as current potential matches. Check the provider for the next application cycle.</p>' +
    (closedHTML || "<p>No closed programs are listed in the current directory.</p>") +
    '<h4>Scholarship Search Directories (' + directories.length + ')</h4>' +
    '<p class="match-notice">These are databases for finding other scholarships, not individual scholarships or confirmed awards. Their results are not counted as potential matches above.</p>' +
    directoryHTML;
}

if (matchButton) matchButton.addEventListener("click", renderMatches);
renderResults();
