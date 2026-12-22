# GS 372 · Nonprofit Management

A self-paced question bank based on *Principles of Nonprofit Management — Complete Study Guide*, Topics 1–12, version 1.0, December 2026. This is an independent study aid. Historical figures, tax examples and case interpretations follow the course guide. The extra exercises were generated with AI assistance and have not been faculty-reviewed.

## Practice

Choose a topic, then pick **Multiple choice** or **True / False**. Each section has its own numbering and progress.

- **Study** checks each choice immediately and shows a rationale with guide page links. Use **Show answer** to reveal a solution without scoring an attempt, or **Try again** to clear it.
- **Quiz** lets you change your answers before submitting. Unanswered questions count in the total. After submission, review explanations and filter to missed questions.
- Enter a question number or select a numbered tile to jump. **Hide unanswered** shows attempted questions only. The bookmark button saves a question for later review.
- **Question bank** searches prompts, options and concepts. **Progress** shows the two formats for all 12 topics.
- Use A–D or T/F to answer, and the left and right arrow keys to move through questions or guide pages.

## Coverage

The first MCQs in each topic preserve the original quiz order and answer choices. The guide questions link to the lesson and original quiz pages. Additional scenarios, numerical exercises and true/false statements test the same course concepts.

| Topic | Guide MCQs | Extra MCQs | True/false | Total |
| --- | ---: | ---: | ---: | ---: |
| 1. The Nonprofit Basics | 8 | 30 | 30 | 68 |
| 2. The Saudi Nonprofit Sector | 8 | 39 | 39 | 86 |
| 3. Mission, Strategy & Effectiveness | 8 | 30 | 30 | 68 |
| 4. Nonprofit Ethics | 8 | 33 | 33 | 74 |
| 5. Managing & Motivating Staff | 8 | 36 | 36 | 80 |
| 6. Volunteer Engagement | 10 | 36 | 36 | 82 |
| 7. Social Entrepreneurship | 10 | 54 | 54 | 118 |
| 8. Programs, Services & Events | 10 | 35 | 35 | 80 |
| 9. Fundraising & Stewardship | 12 | 33 | 33 | 78 |
| 10. Nonprofit Marketing | 12 | 33 | 33 | 78 |
| 11. Corporate Social Responsibility | 12 | 36 | 36 | 84 |
| 12. Nonprofits in Global Perspectives | 12 | 46 | 46 | 104 |
| **Total** | **118** | **441** | **441** | **1,000** |

## Study guide and privacy

Page references use the 182-page PDF numbering, including the front cover. The public repository contains the practice questions and page-specific review notes. To see the original pages, choose the matching guide PDF once per visit in the reader. The file stays in memory on your device. Browser storage keeps study and quiz progress, bookmarks and your last page on this device. The site has no account system or analytics.

## Running the site

Serve the repository root over HTTP, for example with `python3 -m http.server 8000`, then visit [localhost](http://localhost:8000). No package installation or build is required. The repository is ready for static hosting from the root of the main branch. The server must serve JavaScript modules with the correct MIME type.

Run `node validate.cjs` to check the questions and source-page coverage. The bank uses stable IDs. Each entry has a topic `t`, concept `label`, question `q`, options `o`, zero-based answer `a`, explanation `e` and lesson pages `p`. The optional `quiz` field identifies the original quiz page. The optional `source` field preserves the guide’s adaptation tag.

The guide's back-cover artwork appears in the banner. PDF.js and the DM Sans and Lora fonts are included locally with their license files in `vendor/`.
