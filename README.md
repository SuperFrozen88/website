# The Carlisle Kids website

Static family website hosted by GitHub Pages at https://thecarlislekids.com.
Pages publishes the root of the `master` branch. Keep `CNAME` unchanged.

## Decimal Drop

Play at **https://thecarlislekids.com/decimaldrop/**, also linked from the home page.
Choose Math → Adding & Subtracting Decimals, Multiplying Decimals, Dividing Decimals, Geometry & Volume, or Test Smarts, Science → Mixtures & Chemical Reactions / Properties of Matter / Matter and Energy in Plants, or Social Studies → How and Why Europeans Came to the New World (TCI Lesson 4).
The science units follow supplied school materials and the earlier TVA quiz, with a Battle Royale theme. Matter and Energy in Plants has 120 original questions, 12 quick study cards, and a 12-topic adaptive reading guide based on [22 supplied lesson images](apps/decimaldrop/docs/reference/plants-2026-11-05/README.md), with independent evidence and a sixth saved mission.
Social Studies includes 184 original Lesson 4 study questions across 12 skills, 18 study cards, immediate explanations, and independent readiness. Its scope is checked against the family’s [33 classroom lesson screenshots](apps/decimaldrop/docs/reference/tci-lesson-4-2026-10-21/README.md): introduction, nine numbered sections, summary, and the supplied Read & Do and Explore readings. Exact classroom quiz coverage remains unconfirmed. The family’s [SS/Science year-plan photo](apps/decimaldrop/docs/reference/README.md) is retained for future units.
Geometry & Volume (Cube Canyon) covers Go Math! Grade 5 Chapter 11, scoped from the family's [16 worksheet photos](apps/decimaldrop/docs/reference/geometry-2026-12-13/README.md) (Lessons 11.1–11.7 and the Mid-Chapter Checkpoint) and the [Chapter 11 Review/Test](apps/decimaldrop/docs/reference/geometry-review-2026-12-16/README.md) (pp. 511–516). It has 272 seeded questions plus deterministic generation across 17 skills, drawn figures (polygons and triangles with tick and angle marks, quadrilateral hierarchies, solids and plain prisms with dashed hidden edges, unit-cube builds, and L-shaped or stepped composite figures), and 15 study cards.

Test Smarts (Final Circle) practices test-taking habits for dividing decimals: reading what is asked, estimating first, planning multi-step problems, checking that answers make sense and checking backward, explaining with “because” and numbers, and answering every part. It is scoped from a [graded chapter test](apps/decimaldrop/docs/reference/decimals-test-2026-12-13/README.md), whose photos stay in the private references repo. Its page prints practice tests (versions 1–999, coached or plain), a parent scoring guide with no answers on it, and an optional answer key.
Multiplication uses a family-approved provisional Chapter 4 scope, marked unverified until the edition’s contents are supplied. Its 192 seeded questions and deterministic generators keep evidence separate from the original unit.
Existing decimal progress is preserved, and each unit has its own readiness and paused mission.

- Editable React/TypeScript app: `apps/decimaldrop/`
- Published static build: `decimaldrop/` (committed so the existing Pages deployment can serve it)

To develop:

```sh
cd apps/decimaldrop
pnpm install --frozen-lockfile
pnpm dev
```

Before publishing changes to the app:

```sh
cd apps/decimaldrop
pnpm test
pnpm build:pages
```

Commit **both** the source changes and regenerated `decimaldrop/` files, then merge to `master`.
The Pages build uses `/decimaldrop/` as its asset base; the development server still uses `/`.
For a local production-path check, serve the repository root with `python3 -m http.server 8080`
and open `http://127.0.0.1:8080/decimaldrop/`.

Run the app's browser tests against that static server with:

```sh
cd apps/decimaldrop
PLAYWRIGHT_BASE_URL=http://127.0.0.1:8080/decimaldrop/ pnpm test:e2e
```

Progress stays in the browser. To transfer existing progress from the original local app,
use **Export** there and **Import** on the live site.
Localhost and the live domain have separate browser storage. See the app README for details.
