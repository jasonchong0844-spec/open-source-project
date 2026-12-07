# StudentAid Navigator

StudentAid Navigator is a free, static directory that helps students discover U.S. scholarships, grants, and other education-funding programs.

Live site: https://jasonchong0844-spec.github.io/open-source-project/

## Current features

- Search and filter the directory by keyword, location, education level, and application status.
- Compare a student's profile with published program requirements.
- Separate current potential matches, future college-stage opportunities, excluded results, closed applications, and scholarship-search directories.
- Show official program links, source links, deadlines, awards, and the date each record was last checked.
- Keep the site static: no account, payment, or student profile is sent to a server.

## Important limitations

A potential match is only a preliminary screen based on the fields the student enters and the data stored in this repository. It is not an eligibility decision, an award offer, or financial-aid advice. Providers and colleges make final decisions. Some criteria (income, residency history, high-school attendance, designated municipality, enrollment, course completion, and supporting documents) cannot be verified by this tool.

Program dates and requirements change. Every record includes an official provider or source link and a lastVerified date. Check the provider before applying. Closed opportunities remain visible for reference and are not counted as current matches.

## Project files

- index.html — page layout, form, and styling.
- scholarships.js — scholarship and aid program records.
- matcher.js — profile-screening rules, kept separate from page rendering.
- app.js — search, filters, and page rendering.
- tests/matcher.test.js — automated matching tests.
- .github/workflows/test.yml — runs the test suite on pushes and pull requests.

## Local development

This is a static website and does not require a build step. Open index.html in a browser or serve the repository with any static HTTP server.

Run the automated tests with Node.js 20 or later:

    npm test

## Adding or updating a program

1. Use the official scholarship provider, government agency, or institution as the primary source.
2. Confirm the current cycle, deadline, award amount, eligible grades, citizenship/residency, GPA, and enrollment conditions.
3. Update the program record in scholarships.js.
4. Set lastVerified to the date the official information was checked.
5. Add structured requirements under requirements when a rule can be safely screened.
6. Add uncertain or unmodeled criteria to verificationNotes; do not guess or automatically exclude students for criteria the profile cannot verify.
7. Run npm test and verify the live page after deployment.

## Data sources

The directory links directly to official providers and government sources, including Federal Student Aid, New Jersey HESAA, Coca-Cola Scholars Foundation, Jack Kent Cooke Foundation, the Ronald Reagan Presidential Foundation and Institute, NSHSS Foundation, Burger King Foundation / Scholarship America, Elks National Foundation, and American College Foundation.

## License

MIT License. See LICENSE.
