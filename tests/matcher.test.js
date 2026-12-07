const test = require("node:test");
const assert = require("node:assert/strict");
const matcher = require("../matcher.js");

const baseProfile = {
  state: "New Jersey",
  grade: "12",
  gradYear: "2027",
  gpa: "3.6",
  major: "Finance",
  need: "Yes",
  citizenship: "US Citizen",
  collegePlan: "Four-Year",
  rank: "Top 10%",
  njResident: "Yes",
  njHighSchool: "Yes",
  njbest: "No"
};

function program(overrides) {
  return Object.assign({
    id: "sample",
    name: "Sample Scholarship",
    category: "Merit Scholarship",
    state: "Nationwide",
    grades: ["12"],
    status: "Open",
    eligibility: "Sample eligibility",
    requirements: {}
  }, overrides || {});
}

test("search directories are separated from individual awards", function () {
  assert.equal(matcher.isSearchDirectory(program({ id: "careeronestop", category: "Scholarship Search" })), true);
});

test("closed deadlines are not shown as current open opportunities", function () {
  const item = program({ deadlineAt: "2026-12-01T00:00:00Z" });
  assert.equal(matcher.getAvailability(item, new Date("2026-12-06T12:00:00Z")), "closed");
});

test("minimum GPA excludes a profile below the published threshold", function () {
  const item = program({ requirements: { minGPA: 3.0 } });
  const result = matcher.evaluateProgram(item, Object.assign({}, baseProfile, { gpa: "2.8" }));
  assert.equal(result.excluded, true);
});

test("missing GPA remains a potential match with a warning", function () {
  const item = program({ requirements: { minGPA: 3.0 } });
  const result = matcher.evaluateProgram(item, Object.assign({}, baseProfile, { gpa: "" }));
  assert.equal(result.excluded, false);
  assert.ok(result.warnings.length > 0);
});

test("NJ STARS accepts top 10 percent with a two-year college plan", function () {
  const item = program({ requirements: { maxRankPercent: 15, njStarsCountyCollege: true, requiresNJResidency: true } });
  const result = matcher.evaluateProgram(item, Object.assign({}, baseProfile, { collegePlan: "Two-Year", rank: "Top 10%" }));
  assert.equal(result.excluded, false);
});

test("NJ STARS excludes a four-year-only plan", function () {
  const item = program({ requirements: { maxRankPercent: 15, njStarsCountyCollege: true } });
  const result = matcher.evaluateProgram(item, baseProfile);
  assert.equal(result.excluded, true);
});

test("Governor's Urban Scholarship excludes a rank outside the top five percent", function () {
  const item = program({ requirements: { maxRankPercent: 5 } });
  const result = matcher.evaluateProgram(item, baseProfile);
  assert.equal(result.excluded, true);
});

test("U.S.-citizen-only scholarships exclude a known non-citizen status", function () {
  const item = program({ requirements: { usCitizenOnly: true } });
  const result = matcher.evaluateProgram(item, Object.assign({}, baseProfile, { citizenship: "Permanent Resident" }));
  assert.equal(result.excluded, true);
});

test("a qualifying New Jersey high-school pathway is not automatically rejected", function () {
  const item = program({ requirements: { requiresNJResidency: true } });
  const result = matcher.evaluateProgram(item, Object.assign({}, baseProfile, {
    state: "Other State",
    njResident: "No",
    njHighSchool: "Yes"
  }));
  assert.equal(result.excluded, false);
  assert.ok(result.warnings.length > 0);
});

test("future college-only programs are separated from current high-school matches", function () {
  const current = program({ id: "current-award" });
  const future = program({
    id: "future-grant",
    grades: ["College"],
    futureForHighSchoolSeniors: true,
    requirements: { requiredCollegePlan: "Four-Year" }
  });
  const result = matcher.matchPrograms([current, future], baseProfile, new Date("2026-12-06T12:00:00Z"));
  assert.equal(result.matches.length, 1);
  assert.equal(result.future.length, 1);
});

test("the Burger King general track accepts a qualifying 2027 senior profile", function () {
  const item = program({
    id: "burger-king-scholars",
    requirements: {
      minGPA: 2.0,
      graduationYears: ["2027"],
      allowedCollegePlans: ["Two-Year", "Four-Year"]
    }
  });
  const result = matcher.evaluateProgram(item, baseProfile);
  assert.equal(result.excluded, false);
});

test("an incorrect graduation year is excluded from a year-specific award", function () {
  const item = program({ requirements: { graduationYears: ["2027"] } });
  const result = matcher.evaluateProgram(item, Object.assign({}, baseProfile, { gradYear: "2028" }));
  assert.equal(result.excluded, true);
});

test("closed programs and search directories stay in separate result groups", function () {
  const result = matcher.matchPrograms([
    program({ id: "open-award" }),
    program({ id: "closed-award", status: "Application closed" }),
    program({ id: "careeronestop", category: "Scholarship Search" })
  ], baseProfile, new Date("2026-12-06T12:00:00Z"));
  assert.equal(result.matches.length, 1);
  assert.equal(result.closed.length, 1);
  assert.equal(result.directories.length, 1);
});


test("an already-enrolled student is not automatically excluded when institution type is unknown", function () {
  const item = program({ requirements: { requiredCollegePlan: "Four-Year" } });
  const result = matcher.evaluateProgram(item, Object.assign({}, baseProfile, { collegePlan: "Already Enrolled" }));
  assert.equal(result.excluded, false);
  assert.ok(result.warnings.length > 0);
});

test("Pell Grant is a future college option for a current high-school senior", function () {
  const pell = program({
    id: "federal-pell-grant",
    grades: ["12", "College"],
    futureForHighSchoolSeniors: true,
    requirements: { federalAidEligibleStatus: true }
  });
  const result = matcher.matchPrograms([pell], baseProfile, new Date("2026-12-06T12:00:00Z"));
  assert.equal(result.matches.length, 0);
  assert.equal(result.future.length, 1);
});

test("scholarship database has unique IDs and secure official URLs", function () {
  global.window = {};
  require("../scholarships.js");
  const records = global.window.scholarships;
  assert.ok(records.length >= 15);
  const ids = records.map(function (record) { return record.id; });
  assert.equal(new Set(ids).size, ids.length);
  records.forEach(function (record) {
    assert.ok(record.name && record.category && record.deadline && record.status);
    assert.equal(new URL(record.url).protocol, "https:");
    assert.ok(record.source && record.sourceUrl && record.lastVerified);
  });
});
