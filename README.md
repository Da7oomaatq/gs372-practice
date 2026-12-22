# GS 372 · Nonprofit Management

A self-paced question bank based on *Principles of Nonprofit Management — Complete Study Guide*, Topics 1–12, version 1.0, December 2026. This is an independent study aid. Historical figures, tax examples and case interpretations follow the course guide. The extra exercises were generated with AI assistance and have not been faculty-reviewed.

[Open Studybank](https://da7oomaatq.github.io/gs372-practice/) · [Start a shuffled exam](https://da7oomaatq.github.io/gs372-practice/#exams)

## Exam priorities and Numbers

[Ranked practice](https://da7oomaatq.github.io/gs372-practice/#practice/1/mcq/1/study/ranked/all) · [Numbers](https://da7oomaatq.github.io/gs372-practice/#practice/1/num/1/study/ranked/all) · [Final exam](https://da7oomaatq.github.io/gs372-practice/#final)

Choose **Most likely first** to work down the ranked list in each chapter or **High priority only** for a shorter first pass. Each chapter has 12 high-priority MCQs and 8 high-priority true/false questions, giving 240 in total. The question bank supports both views. The default order still follows the original bank.

These are editorial estimates of study value. The course guide’s exam traps, practice quizzes and learning objectives informed the ordering in `priority.js`. Narrower details generally come later. The ranking has no official exam weighting or past-paper probabilities. **How ranks work** links to the chapter review pages in Practice.

**Numbers** groups 173 existing questions involving calculations, dates, rates, counts, thresholds and interpretation of figures. Its own ranking puts arithmetic first and marks the top third of each chapter high. Uncheck **Include number questions** to leave those items out of ordinary practice. The bank and shuffles still contain 1,000 unique questions. Study answers follow the same question across views. Quizzes for subsets have independent scores. Progress shows the full chapter quizzes.

## Shuffled exams

**Final exam** starts with 24 MCQs and 12 true/false questions, with all earlier shuffle questions excluded by default. You can change the sizes and exclusion rule. After exclusions, the sampler balances topics and starts with the highest available tier per topic and format. It favors distinct concepts within a tier and draws randomly from up to three leading candidates. It uses the next tier if needed and never silently reintroduces excluded IDs. Numbers stay mixed into both exam styles.

Open **Exams** and start a numbered shuffle. The default exam draws 24 multiple-choice and 12 true/false questions across all 12 topics. Change either count, set one to zero for a single section, or choose **Use all available** for the entire eligible bank. The sampler balances topics as far as availability allows and randomizes the order within each section. It also shuffles MCQ answer choices.

After the first shuffle, choose how earlier attempts affect the next one. You can apply the rule to one earlier shuffle or all of them.

- **Allow repeats** draws from the full bank.
- **Skip answered questions** excludes any question you answered in the selected attempts, even if the answer was incorrect or the exam is still in progress.
- **Skip all previous questions** excludes every question included in the selected attempts, even those left blank.

Each shuffle saves automatically in this browser, independently of topic practice and other shuffles. **Save & exit** returns to **My shuffles**. Select **Resume** to return to the same section, question, answer choices and progress. Clearing site data removes saved attempts. They do not sync across browsers or devices.

**Finish exam** asks for confirmation before locking both sections. Unanswered items count toward the total. Review the marks for each section, the explanations and the linked guide pages at any time after submission.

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

## Study guide and progress

Page references use the 182-page PDF numbering, including the front cover. The full [study guide](guide.pdf) is included. Select a page reference in an explanation to read it, then close the reader to resume the same question. Browser storage keeps study and quiz progress, bookmarks and your last page on this device. The site has no account system or analytics.

## Running the site

Serve the repository root over HTTP, for example with `python3 -m http.server 8000`, then visit [localhost](http://localhost:8000). No package installation or build is required. The site uses static files in the repository root. The server must serve JavaScript modules with the correct MIME type.

Run `node validate-priority.cjs` to check priorities, numerical coverage and final-exam sampling. Run `node validate.cjs` to check the questions and source-page coverage. Run `node validate-shuffles.cjs` to check randomized grading, topic coverage, exclusions and attempt independence. The bank uses stable IDs. Each entry has a topic `t`, concept `label`, question `q`, options `o`, zero-based answer `a`, explanation `e` and lesson pages `p`. The optional `quiz` field identifies the original quiz page. The optional `source` field preserves the guide’s adaptation tag.

The guide's back-cover artwork appears in the banner. PDF.js and the DM Sans and Lora fonts are included locally with their license files in `vendor/`.
