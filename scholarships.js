const scholarships = [
  {
    id: "coca-cola-scholars",
    name: "Coca-Cola Scholars Program",
    category: "Merit Scholarship",
    state: "Nationwide",
    grades: ["12"],
    award: "$20,000",
    deadline: "September 30, 2026 at 5:00 PM ET",
    deadlineAt: "2026-09-30T21:00:00Z",
    status: "2027 application closed",
    eligibility: "Current high school students graduating in the 2026–2027 school year; minimum 3.0 GPA; must meet the Foundation's eligible citizenship or immigration categories and plan to pursue a degree at an accredited U.S. postsecondary institution.",
    url: "https://www.coca-colascholarsfoundation.org/apply/",
    source: "Coca-Cola Scholars Foundation",
    sourceUrl: "https://www.coca-colascholarsfoundation.org/apply/",
    lastVerified: "2026-12-06",
    requirements: { minGPA: 3.0, graduationYears: ["2027"], federalAidEligibleStatus: true },
    verificationNotes: [
      "The 2027 application is closed. The Foundation lists U.S. citizens, nationals, permanent residents, refugees, asylees, Cuban-Haitian entrants, and humanitarian parolees among eligible categories."
    ]
  },
  {
    id: "nj-stars",
    name: "New Jersey NJ STARS",
    category: "State Scholarship",
    state: "New Jersey",
    grades: ["12"],
    award: "Eligible community college tuition",
    deadline: "Check the HESAA deadline and your local county college",
    status: "Check current application requirements",
    eligibility: "For qualifying New Jersey high school graduates who rank in the top 15% of their class during junior or senior year and enroll at their local county college. Additional residency, course, enrollment, and application requirements apply.",
    url: "https://www.hesaa.org/Pages/NJScholarships.aspx",
    source: "New Jersey Higher Education Student Assistance Authority (HESAA)",
    sourceUrl: "https://www.hesaa.org/Pages/NJScholarships.aspx",
    lastVerified: "2026-12-06",
    requirements: { requiresNJResidency: true, maxRankPercent: 15, njStarsCountyCollege: true },
    verificationNotes: [
      "Confirm the local county-college, required high-school courses, residency, and current application rules with HESAA and the college."
    ]
  },
  {
    id: "nj-stars-ii",
    name: "New Jersey NJ STARS II",
    category: "State Scholarship",
    state: "New Jersey",
    grades: ["College"],
    award: "$2,500 per academic year for up to four semesters",
    deadline: "Check HESAA and the participating transfer college",
    status: "Check current application requirements",
    eligibility: "For eligible NJ STARS recipients who earn an associate degree at their county college and transfer to a participating New Jersey bachelor's-degree institution.",
    url: "https://www.hesaa.org/Pages/NJScholarships.aspx",
    source: "New Jersey HESAA",
    sourceUrl: "https://www.hesaa.org/Pages/NJScholarships.aspx",
    lastVerified: "2026-12-06",
    futureForHighSchoolSeniors: true,
    requirements: { requiresNJResidency: true },
    verificationNotes: [
      "This is a later transfer-stage award. Prior NJ STARS participation, associate-degree completion, and a participating transfer institution are required."
    ]
  },
  {
    id: "nj-tuition-aid-grant",
    name: "New Jersey Tuition Aid Grant (TAG)",
    category: "Need-Based Grant",
    state: "New Jersey",
    grades: ["12", "College"],
    award: "Varies by eligibility and institution",
    deadline: "Check the HESAA state-aid deadline",
    status: "FAFSA or NJ Alternative Financial Aid Application required",
    eligibility: "Need-based grant for eligible New Jersey residents attending approved New Jersey colleges. Applicants must complete the FAFSA or, if eligible, the NJ Alternative Financial Aid Application and meet state residency, income, enrollment, and other rules.",
    url: "https://www.hesaa.org/Pages/TAG.aspx",
    source: "New Jersey HESAA",
    sourceUrl: "https://www.hesaa.org/Pages/TAG.aspx",
    lastVerified: "2026-12-06",
    futureForHighSchoolSeniors: true,
    requirements: { requiresNJResidency: true, financialNeedConsidered: true },
    verificationNotes: [
      "HESAA's residency rules include a qualifying New Jersey high-school attendance and graduation pathway in some circumstances. Parent residency and income verification rules may also apply."
    ]
  },
  {
    id: "garden-state-guarantee",
    name: "New Jersey Garden State Guarantee",
    category: "State Grant",
    state: "New Jersey",
    grades: ["College"],
    award: "Eligible students with AGI of $0–$65,000 may pay $0 net tuition and fees in years three and four",
    deadline: "Complete the FAFSA or NJ Alternative Financial Aid Application by the applicable state deadline",
    status: "Check future college eligibility",
    eligibility: "For New Jersey residents at in-state public four-year colleges who are pursuing their first bachelor's degree, enrolled full time, and in their third or fourth year (60–128 earned credits). Household AGI must be between $0 and $65,000 for the $0 net tuition-and-fees tier.",
    url: "https://hesaa.org/Pages/gsg.aspx",
    source: "New Jersey HESAA",
    sourceUrl: "https://hesaa.org/Pages/gsg.aspx",
    lastVerified: "2026-12-06",
    futureForHighSchoolSeniors: true,
    requirements: { requiresNJResidency: true, requiredCollegePlan: "Four-Year", financialNeedConsidered: true },
    verificationNotes: [
      "This is a third- and fourth-year college benefit, not a freshman-year scholarship. Full-time enrollment, 60–128 earned credits, first-bachelor's status, and the current AGI threshold must be confirmed."
    ]
  },
  {
    id: "federal-pell-grant",
    name: "Federal Pell Grant",
    category: "Federal Grant",
    state: "Nationwide",
    grades: ["12", "College"],
    award: "Varies by award year and FAFSA eligibility",
    deadline: "Complete the FAFSA for the correct award year",
    status: "FAFSA required",
    eligibility: "Need-based federal grant for eligible undergraduate students who have not earned a bachelor's, graduate, or professional degree. Financial need and other federal eligibility rules apply.",
    url: "https://studentaid.gov/understand-aid/types/grants/pell",
    source: "Federal Student Aid, U.S. Department of Education",
    sourceUrl: "https://studentaid.gov/articles/dont-miss-out-on-pell-grants/",
    lastVerified: "2026-12-06",
    futureForHighSchoolSeniors: true,
    requirements: { federalAidEligibleStatus: true, financialNeedConsidered: true },
    verificationNotes: [
      "The 2026–2027 maximum Pell Grant is $7,395. The 2027–2028 maximum had not yet been announced on the date this record was checked."
    ]
  },
  {
    id: "federal-work-study",
    name: "Federal Work-Study",
    category: "Federal Work Program",
    state: "Nationwide",
    grades: ["12", "College"],
    award: "Part-time wages; pay depends on the job and hours worked",
    deadline: "Complete the FAFSA and contact the college's financial aid office",
    status: "FAFSA required",
    eligibility: "Part-time employment for eligible students with financial need at participating colleges, career schools, and trade schools. Funding and job availability depend on the school.",
    url: "https://studentaid.gov/understand-aid/types/work-study",
    source: "Federal Student Aid, U.S. Department of Education",
    sourceUrl: "https://studentaid.gov/articles/8-things-federal-work-study/",
    lastVerified: "2026-12-06",
    futureForHighSchoolSeniors: true,
    requirements: { federalAidEligibleStatus: true, financialNeedConsidered: true },
    verificationNotes: [
      "Students must submit the FAFSA, be accepted by a participating institution, and receive a work-study award. Jobs and funding are limited."
    ]
  },
  {
    id: "careeronestop",
    name: "CareerOneStop Scholarship Finder",
    category: "Scholarship Search",
    state: "Nationwide",
    grades: ["9", "10", "11", "12", "College"],
    award: "Varies by scholarship",
    deadline: "Varies by scholarship",
    status: "Search available opportunities",
    eligibility: "A U.S. Department of Labor search tool for finding scholarships and other education funding. Each listed scholarship has its own rules.",
    url: "https://www.careeronestop.org/Toolkit/Training/find-scholarships.aspx",
    source: "U.S. Department of Labor CareerOneStop",
    sourceUrl: "https://www.careeronestop.org/Toolkit/Training/find-scholarships.aspx",
    lastVerified: "2026-12-06"
  },
  {
    id: "collegeboard-bigfuture",
    name: "College Board BigFuture Scholarship Search",
    category: "Scholarship Search",
    state: "Nationwide",
    grades: ["9", "10", "11", "12", "College"],
    award: "Varies by scholarship",
    deadline: "Varies by scholarship",
    status: "Search available opportunities",
    eligibility: "A College Board scholarship search database. Eligibility, awards, and deadlines depend on the individual scholarship provider.",
    url: "https://bigfuture.collegeboard.org/pay-for-college/scholarship-search",
    source: "College Board BigFuture",
    sourceUrl: "https://bigfuture.collegeboard.org/pay-for-college/scholarship-search",
    lastVerified: "2026-12-06"
  },
  {
    id: "nj-governor-urban",
    name: "Governor's Urban Scholarship",
    category: "Merit and Need-Based Scholarship",
    state: "New Jersey",
    grades: ["12"],
    award: "Amount and availability set by the annual New Jersey state budget",
    deadline: "Complete the FAFSA or NJ Alternative Financial Aid Application by the state deadline",
    status: "Check HESAA eligibility notification",
    eligibility: "For eligible New Jersey students from designated municipalities who rank in the top 5% of their class and have at least a 3.0 cumulative GPA at the end of junior year. Financial need, 12-month New Jersey residency, an approved college, and full-time enrollment also apply.",
    url: "https://hesaa.org/Pages/GUS.aspx",
    source: "New Jersey HESAA",
    sourceUrl: "https://hesaa.org/Pages/GUS.aspx",
    lastVerified: "2026-12-06",
    requirements: { requiresNJResidency: true, maxRankPercent: 5, minGPA: 3.0, financialNeedConsidered: true },
    verificationNotes: [
      "HESAA determines eligibility using high-school class-rank information. Applicants must also live in one of 33 designated communities and attend an approved New Jersey institution."
    ]
  },
  {
    id: "njbest-529",
    name: "NJBEST 529 Scholarship",
    category: "State Scholarship",
    state: "New Jersey",
    grades: ["12", "College"],
    award: "Up to $6,000, one time",
    deadline: "Check HESAA application details",
    status: "Check current application availability",
    eligibility: "For eligible beneficiaries of NJBEST 529 College Savings Plan accounts when the account's saved funds are used for qualified expenses at an accredited postsecondary school in New Jersey.",
    url: "https://www.hesaa.org/Pages/NJScholarships.aspx",
    source: "New Jersey HESAA",
    sourceUrl: "https://www.hesaa.org/Pages/NJScholarships.aspx",
    lastVerified: "2026-12-06",
    requirements: { requiresNJResidency: true, requiresNJBESTAccount: true },
    verificationNotes: [
      "Confirm account-holder and beneficiary rules, qualified use of funds, and current application requirements with HESAA."
    ]
  },
  {
    id: "nj-governor-vocations",
    name: "Governor's Industry Vocations Scholarship",
    category: "Career and Technical Education",
    state: "New Jersey",
    grades: ["12", "College"],
    award: "Check the current HESAA award amount",
    deadline: "Fall semester: December 1; Spring semester: June 1",
    status: "Check next application period",
    eligibility: "For eligible women and students of color pursuing a certificate or degree in a construction-related field at an eligible New Jersey community college, county vocational/technical school, or proprietary trade school.",
    url: "https://www.hesaa.org/Pages/NJScholarships.aspx",
    source: "New Jersey HESAA",
    sourceUrl: "https://www.hesaa.org/Pages/NJScholarships.aspx",
    lastVerified: "2026-12-06",
    requirements: { requiresNJResidency: true, constructionRelated: true },
    verificationNotes: [
      "The provider lists December 1 for the fall semester and June 1 for the spring semester. Confirm the eligible school and program before applying."
    ]
  },
  {
    id: "jack-kent-cooke-college",
    name: "Jack Kent Cooke College Scholarship",
    category: "Merit and Need-Based Scholarship",
    state: "Nationwide",
    grades: ["12"],
    award: "Up to $55,000 per year",
    deadline: "November 11, 2026",
    status: "2027 application closed",
    eligibility: "For high-achieving high school seniors graduating in spring 2027 who plan to attend an accredited four-year college. The program lists a minimum 3.75 unweighted GPA and demonstrated financial need among its requirements.",
    url: "https://www.jkcf.org/our-scholarships/college-scholarship-program/how-to-apply/",
    source: "Jack Kent Cooke Foundation",
    sourceUrl: "https://www.jkcf.org/our-scholarships/college-scholarship-program/how-to-apply/",
    lastVerified: "2026-12-06",
    requirements: { minGPA: 3.75, graduationYears: ["2027"], requiredCollegePlan: "Four-Year", financialNeedConsidered: true },
    verificationNotes: [
      "The 2027 College Scholarship Program application closed November 11, 2026. Check the Foundation's next cycle for future deadlines."
    ]
  },
  {
    id: "ge-reagan-foundation",
    name: "GE-Reagan Foundation Scholarship",
    category: "Merit and Leadership Scholarship",
    state: "Nationwide",
    grades: ["12"],
    award: "Up to $40,000 total ($10,000 per year, renewable for up to three additional years)",
    deadline: "January 7, 2027 at 3:00 PM ET",
    deadlineAt: "2027-01-07T20:00:00Z",
    status: "Open",
    eligibility: "For U.S. citizens who are high school seniors graduating in winter 2026 or spring 2027, have at least a 3.0 GPA, demonstrate leadership, drive, integrity, and citizenship, and plan to enroll full time at an accredited U.S. four-year college for 2027–2028.",
    url: "https://www.reaganfoundation.org/education/ge-reagan-foundation-scholarship",
    source: "Ronald Reagan Presidential Foundation and Institute",
    sourceUrl: "https://www.reaganfoundation.org/education/ge-reagan-foundation-scholarship",
    lastVerified: "2026-12-06",
    requirements: { minGPA: 3.0, graduationYears: ["2027"], usCitizenOnly: true, requiredCollegePlan: "Four-Year" },
    verificationNotes: [
      "The application is open. Leadership, integrity, drive, and citizenship are selection criteria in addition to the listed eligibility rules."
    ]
  },
  {
    id: "nshss-pathfinder-two-year",
    name: "NSHSS Foundation Pathfinder Scholarship — Two-Year Degree",
    category: "Merit and Need-Considered Scholarship",
    state: "Nationwide",
    grades: ["12"],
    award: "$5,000 (two awards)",
    deadline: "April 5, 2027 at 11:59 PM ET",
    deadlineAt: "2027-04-06T03:59:00Z",
    status: "Open",
    eligibility: "For high school seniors graduating in 2027 with at least a 3.0 unweighted GPA who plan to enroll in an accredited community college or two-year associate-degree program. U.S. citizenship and NSHSS membership are not required; financial need is considered but not required.",
    url: "https://www.nshss.org/scholarships/s/nshss-foundation-pathfinder-scholarship/",
    source: "NSHSS Foundation",
    sourceUrl: "https://www.nshss.org/scholarships/s/nshss-foundation-pathfinder-scholarship/",
    lastVerified: "2026-12-06",
    requirements: { minGPA: 3.0, graduationYears: ["2027"], requiredCollegePlan: "Two-Year" },
    verificationNotes: [
      "The application requires an essay, an academic resume, an unofficial transcript, and one or two recommendations. Financial-need documents are optional."
    ]
  },
  {
    id: "nshss-pathfinder-four-year",
    name: "NSHSS Foundation Pathfinder Scholarship — Four-Year College",
    category: "Merit and Need-Considered Scholarship",
    state: "Nationwide",
    grades: ["12"],
    award: "$10,000 (two awards)",
    deadline: "April 5, 2027 at 11:59 PM ET",
    deadlineAt: "2027-04-06T03:59:00Z",
    status: "Open",
    eligibility: "For high school seniors graduating in 2027 with at least a 3.0 unweighted GPA who plan to enroll at an accredited four-year college or university. U.S. citizenship and NSHSS membership are not required; financial need is considered but not required.",
    url: "https://www.nshss.org/scholarships/s/nshss-foundation-pathfinder-scholarship-4-year/",
    source: "NSHSS Foundation",
    sourceUrl: "https://www.nshss.org/scholarships/s/nshss-foundation-pathfinder-scholarship-4-year/",
    lastVerified: "2026-12-06",
    requirements: { minGPA: 3.0, graduationYears: ["2027"], requiredCollegePlan: "Four-Year" },
    verificationNotes: [
      "The application requires an essay, an academic resume, an unofficial transcript, and one or two recommendations. Financial-need documents are optional."
    ]
  },
  {
    id: "burger-king-scholars",
    name: "BURGER KING Scholars Program",
    category: "Merit and Need-Considered Scholarship",
    state: "Nationwide",
    grades: ["12"],
    award: "General awards are usually $1,000–$5,000; special WHOPPER awards up to $60,000",
    deadline: "December 15, 2026 at 11:59 PM CT",
    deadlineAt: "2026-12-16T05:59:00Z",
    status: "Open",
    eligibility: "For 2027 high school graduates in the U.S., Puerto Rico, or Guam with a cumulative high-school GPA of at least 2.0 who plan to enroll full time throughout 2027–2028 at an accredited two- or four-year college, university, or vocational-technical school. Work experience, school/community activities, and financial need are considered.",
    url: "https://scholarshipamerica.org/scholarship/burgerking/",
    source: "Burger King Foundation and Scholarship America",
    sourceUrl: "https://www.burgerkingfoundation.org/programs/burger-king-sm-scholars",
    lastVerified: "2026-12-06",
    requirements: { minGPA: 2.0, graduationYears: ["2027"], allowedCollegePlans: ["Two-Year", "Four-Year"], financialNeedConsidered: true },
    verificationNotes: [
      "The application closes December 15, 2026 at 11:59 PM Central Time, or earlier if 30,000 community applications have been received. Apply early.",
      "The special $60,000 WHOPPER award has additional U.S./Canadian citizenship, 3.5 GPA, leadership, substantial work-experience, and financial-need criteria."
    ]
  },
  {
    id: "acf-visionary-scholarship",
    name: "American College Foundation Visionary Scholarship",
    category: "Merit Scholarship",
    state: "Nationwide",
    grades: ["9", "10", "11", "12"],
    award: "$1,000–$2,500 (five awards per deadline cycle)",
    deadline: "March 15, 2027",
    status: "Open",
    eligibility: "For high school students in the graduating classes of 2027, 2028, 2029, or 2030. No financial need is required and there is no application fee. Awards are one-time and paid to the student's accredited U.S. institution.",
    url: "https://americancollegefoundation.org/college-planning-visionary-scholarship-details/",
    source: "American College Foundation",
    sourceUrl: "https://americancollegefoundation.org/school-counselor-acf-scholarship-details/",
    lastVerified: "2026-12-06",
    requirements: { graduationYears: ["2027", "2028", "2029", "2030"] },
    verificationNotes: [
      "Five awards are offered per deadline cycle. The 2027–2028 spring-cycle deadline is March 15, 2027."
    ]
  },
  {
    id: "elks-most-valuable-student",
    name: "Elks Most Valuable Student Scholarship",
    category: "Merit and Need-Based Scholarship",
    state: "Nationwide",
    grades: ["12"],
    award: "$1,000–$7,500 per year; top 20 finalists receive $30,000",
    deadline: "November 12, 2026 at 11:59 PM PT",
    deadlineAt: "2026-11-13T07:59:00Z",
    status: "2027 application closed",
    eligibility: "For current U.S. high school seniors who are U.S. citizens and plan to enroll full time in a four-year undergraduate degree program at an accredited U.S. college or university. Selection considers academics, leadership, community involvement, and financial need.",
    url: "https://www.elks.org/scholars/scholarships/mvs.cfm",
    source: "Elks National Foundation",
    sourceUrl: "https://www.elks.org/scholars/scholarships/mvs.cfm",
    lastVerified: "2026-12-06",
    requirements: { usCitizenOnly: true, requiredCollegePlan: "Four-Year" },
    verificationNotes: [
      "The 2027 application is closed. The Foundation lists 500 four-year awards; the top 20 finalists receive $30,000 and the 480 runners-up receive $4,000."
    ]
  }
];

window.scholarships = scholarships;
