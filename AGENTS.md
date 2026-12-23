# DojoCode Resource Curator - Agent Guidelines

This file provides comprehensive context for AI curators on how to create, structure, and manage **all DojoCode resource types** by calling the `dojocode` MCP tools: coding **challenges**, **contests**, **courses**, **learning paths**, **projects**, **assignments**, **business reports**, and **hackathons**.

The document is organized in parts. Read the **Session start** section first (it applies to every workflow), then jump to the part for the resource you are creating:

- **Part 1 — Challenges**: full file-based authoring (starter code, solutions, tests), packaging, upload, and test execution. This is the largest part and the foundation the other resources build on. Starts at "Challenge Creation Process" below.
- **Part 2 — Contests**: assemble existing challenges into a timed competition (`create_contest`).
- **Part 3 — Courses**: assemble existing challenges into a guided, lesson-by-lesson course grouped in chapters (`create_course`).
- **Part 3B — Learning Paths**: string existing courses into an ordered learning path (`create_learning_path`).
- **Part 4 — Projects**: create a free-form sandbox project from a template and a file tree (`create_project`).
- **Part 5 — Assignments**: assign a course or a challenge (`create_assignment`), or a whole learning path (`assign_learning_path`), to students / groups.
- **Part 6 — Business Reports**: generate persisted snapshots — groups statistics, a contest's leaderboard, a course's progress leaderboard, or a hackathon's ranking (`generate_business_report`).
- **Part 7 — Hackathons**: plan a project competition judged by a jury — brief, criteria, judges — and create the draft (`create_hackathon`).

> **Organizations / workspace.** Business work (contests, assignments, student groups, and the content that belongs to them) is scoped to an **organization workspace**. Establish the active workspace at session start with `get_my_organizations` → `select_organization` before any org-scoped operation — see **Organization workspace** under *Session start*.

Each resource type has its own top-level folder in this repo (`challenges/`, `contests/`, `courses/`, `learning-paths/`, `projects/`, `assignments/`, `hackathons/`) with a committed `*-example` descriptor inside it, while the full library of challenge template samples lives under `challenges/challenge-samples/`. Contests, courses, and assignments reference **existing** challenges (and courses), and learning paths reference existing courses, by their platform `_id` — always resolve those IDs first via `get_my_challenges` / `get_challenges` / `get_my_courses` / `get_courses` / `get_my_learning_paths` before calling a create tool. Parts 2–6 and their MCP workflows live at the **end of this file**, after the challenge workflows.

## Session start (mandatory first step)

> Applies to any workflow that needs template IDs (challenges, projects). Contests, courses, learning paths, and assignments do not need `templatesConfiguration.json`, but running this step at session start is harmless and recommended.

**Before doing any other operation**, at the start of the chat/session:

1. **Call `get_templates`**: Use the MCP command `get_templates` with `{}` to fetch all live templates. The response returns only the fields needed for configuration: `_id`, `key`, and `language` for each template.
2. **Build templates config**: From the response array, build a JSON object where:
   - **Key**: each template's `key` (e.g. `nodejs-jest`, `python`, `reactjs-jest`)
   - **Value**: `{ "_id": "<template._id>", "selectedLanguage": "<template.language>" }`
3. **Save to `templatesConfiguration.json`**:
   - If `templatesConfiguration.json` does not exist, create it and write the built object.
   - If it already exists, replace its entire content with the built object.

Use the resulting `templatesConfiguration.json` as the source of truth for template `_id` and `selectedLanguage` in all subsequent operations (creating challenges, adding variations, etc.). Do not rely on hardcoded IDs in this document; always use values from `templatesConfiguration.json` (or from the file you just wrote at session start).

## Organization workspace (business / instructor work)

DojoCode is **organization-scoped**. A business account belongs to one or more **organizations** (workspaces); the content it creates (challenges, projects, courses, learning paths, contests), its student **groups**, and its **assignments** all live inside the *active* workspace. Owners/admins manage an organization; students are members.

**Before any organization-scoped operation** — creating a contest or assignment, listing/creating groups or students, or managing members — make the right workspace active:

1. Call `get_my_organizations` to list the workspaces the account belongs to (each with your `role` — `owner` | `admin` | `member` — and the org `_id`). If there is exactly one, use it. If there are several, ask the user which to work in.
2. Call `select_organization` with that `organizationId` to make it active. (Omit `organizationId` to switch back to the personal workspace.) Content, group, and assignment tools then operate inside that org and stamp new resources with it.

To confirm which workspace is *currently* active without changing it, call `get_current_organization` — it returns the active org (`_id`, `name`, `role`, `plan`), or `{ workspace: 'personal' }` when none is selected. Use it to answer "which organization am I in?" and to check context before creating resources.

If a group/assignment/contest tool ever fails with *"Select an organization workspace"*, you skipped this step — run it and retry.

**Who can do what:** only the `business` tier — a Business account, or an org **owner/admin** — can create/manage organizations, groups, students, contests, learning paths, and assignments. Plain members can list their orgs and select a workspace, but not manage it.

**Managing the org roster (owner/admin):**

- `list_organization_members` — see everyone in the org (owners/admins/members) with `membershipId`, `user`, `role`, `status`.
- `create_organization_user` — create a **brand-new** student (or admin) account and add them to the org in one call (`email`, `password`, `username`, `firstName`, `lastName`, optional `role`, default `member`).
- `add_organization_member` — add an **existing** DojoCode account to the org by `email` or `userId` (with `role`).
- `update_member_role` / `remove_member` — change a member's role or remove them (the owner can't be changed or removed).
- `create_organization` — bootstrap a new organization (the caller becomes its owner); only needed if the account has none.

> Assignment recipients are still resolved from **groups** (`get_my_groups` / `get_my_students`); a `studentId` must belong to one of your groups. Adding someone to the org roster makes them manageable, but put them in a group before assigning to them individually.

---

# Part 1 — Challenges

Everything from here until "Part 2 — Contests" covers authoring a coding challenge: its on-disk structure, file requirements, packaging, upload, and test execution. The other resource types (Parts 2–5) reference challenges created here, so this is the foundation.

## Challenge Creation Process

### Template Types

The system supports two main categories of challenges:

#### Terminal Challenges

- **nodejs-jest**: Node.js with Jest testing framework
- **nodets-jest**: NodeTS with Jest testing framework
- **python**: Python with pytest testing framework
- **php**: Php with PHPUnit testing framework
- **java**: Java with jupiter testing framework
- **ruby**: Ruby with rspec testing framework
- **rust**: Rust with test
- **c**: C with Criterion testing framework
- **cpp**: C++ with Catch2 testing framework. **Write all C++ in Romanian school style:** put `using namespace std;` after the `#include` lines and never write the `std::` prefix (`cout`, `cin`, `endl`, `string`, `vector`, `to_string`, `max`, `sort`, ...). This applies to every C++ line a learner sees: the starter, the solution, `main.cpp`, the visible tests, the README examples, lesson theory and quiz questions and variants. A teacher reported that `std::` confused students and cost class time (2026-11-17). Watch for names that `using namespace std;` makes ambiguous in learner code, such as a global `count`, `distance`, `max`, `data` or `size`. Rename the learner's identifier rather than bringing back `std::`.
- **csharp**: C# with xUnit testing framework
- **go**: Go with testing package
- **solidity**: Solidity with Foundry (`forge test`) — Solidity-native tests via `forge-std/Test.sol`

Note: The Node templates (`nodejs-jest`, `nodets-jest`) support running an HTTP server (for example using Node's built-in `http` or `express`). This enables two optional interactive behaviors that a challenge variation may expose:

- **Live Preview**: Runs the challenge as a web app and exposes a browser preview. Useful for UI or interactive endpoint demos.
- **API Tester**: Starts a backend HTTP server so automated API tests (or a manual API tester) can call challenge endpoints.

A variation may enable only Live Preview, only the API Tester, or both. When authoring such variations.

- **When creating the challenge variation**, ensure the following `runtimeOptions` are set in the backend:
  - `runtimeOptions.browserPreviewVisibility`: Set to `true` if Live Preview should be enabled
  - `runtimeOptions.enableApiTester`: Set to `true` if API Tester should be enabled

Note: A reference sample demonstrating both Live Preview and API Tester is included at `challenges/challenge-samples/nodejs_jest_with_preview_and_apiTester-example-challenge`. Use it as a template when creating `nodejs-jest` or `nodets-jest` variations that expose a web server.

Note: Every terminal template except `solidity` also supports **output tests** — tests that run the learner's whole program and compare what it prints, for beginner challenges where the learner does not know functions yet. See [Output Tests (Programs Without Functions)](#output-tests-programs-without-functions).

#### Browser Challenges

- **vuejs-jest**: Vue.js with Jest testing framework using @testing-library/vue
- **vuets-jest**: Vue.js TypeScript with Jest testing framework using @testing-library/vue
- **reactjs-jest**: React.js with Jest testing framework using @testing-library/react
- **reactts-jest**: React.js TypeScript with Jest testing framework using @testing-library/react
- **svelte-jest**: Svelte with Jest testing framework using @testing-library/svelte
- **vanillajs-jest**: Vanilla JavaScript with Jest testing framework using @testing-library/dom
- **vanillats-jest**: Vanilla TypeScript with Jest testing framework using @testing-library/dom
- **angular-jest**: Angular with Jest testing framework using @testing-library/angular
- **solidjs**: SolidJS with Vitest using @solidjs/testing-library
- **solidjs_ts**: SolidJS TypeScript with Vitest using @solidjs/testing-library

#### Full Stack Challenges

Full-stack templates run their framework's dev server and combine frontend rendering with server-side routes / loaders / actions / API routes. Tests use Vitest.

- **nextjs**: Next.js (App Router) JavaScript with Vitest using @testing-library/react
- **nextjs_ts**: Next.js (App Router) TypeScript with Vitest using @testing-library/react
- **astro**: Astro JavaScript with Vitest using astro/container (`experimental_AstroContainer`)
- **astro_ts**: Astro TypeScript with Vitest using astro/container (`experimental_AstroContainer`)
- **sveltekit**: SvelteKit JavaScript with Vitest using @testing-library/svelte (Svelte 5)
- **sveltekit_ts**: SvelteKit TypeScript with Vitest using @testing-library/svelte (Svelte 5)
- **remix**: Remix (Vite) JavaScript with Vitest using @testing-library/react
- **remix_ts**: Remix (Vite) TypeScript with Vitest using @testing-library/react

#### Backend Challenges

Backend templates run their framework's HTTP server and expose API endpoints. Tests use Vitest plus the framework's built-in request injector (no real port is bound during tests).

- **nestjs**: NestJS TypeScript with Vitest + @nestjs/testing (`Test.createTestingModule(...).compile()`). Author edits services / controllers; the controller's `getHello()` etc. is called directly in tests.
- **fastify**: Fastify TypeScript with Vitest using `app.inject({ method, url })` against the `FastifyInstance` returned by `buildApp()`.
- **hono**: Hono TypeScript with Vitest using `app.request(path)` against the exported Hono instance. Handlers MUST `return` `c.text()` / `c.json()` — calling without returning makes Hono answer `404 Not Found` (or `500` when a middleware runs first), verified on hono 4.12.

#### Database Challenges

Database templates run an in-browser WebAssembly database for the live Preview, and the same WASM driver in Node for tests. The user edits `.sql` files; on save, every non-test `.sql` file is re-executed against the same in-memory database in lexicographic order (prefix files like `01-schema.sql`, `02-data.sql` if you need ordering). Files named `*.test.sql` are skipped by auto-run. The Preview panel renders rows from the last `SELECT` plus a live schema sidebar.

- **pglite**: PostgreSQL in WASM via `@electric-sql/pglite`. Tests use `createPgliteTestDb(import.meta.url)` from `@dojocode/sql-test-helpers/pglite` — returns a `PgliteTestDb` instance pre-seeded by running every project `.sql` file, with `await db.query<T>(sql)` for assertions. Supports CTEs, window functions, JSON, full-text search, `SERIAL`, `ON CONFLICT`.
- **sqlite**: SQLite in WASM via `@sqlite.org/sqlite-wasm`. Tests use `createSqliteTestDb(import.meta.url)` from `@dojocode/sql-test-helpers/sqlite` — returns a `SqliteTestDb` instance (synchronous `db.query<T>(sql)`). Use `INTEGER PRIMARY KEY AUTOINCREMENT` instead of PostgreSQL's `SERIAL`; introspect schema with `sqlite_master` and `PRAGMA table_info(...)`.

#### Mobile Challenges

Mobile templates run React Native components (`View`, `Text`, `StyleSheet`, `Pressable`, etc.) in the browser via [`react-native-web`](https://necolas.github.io/react-native-web/). The same `App.{jsx,tsx}` source compiles unchanged for iOS/Android via Expo or RN CLI — only the browser preview is the differentiator. Source code imports from `'react-native'`; the Vite alias resolves to `react-native-web` at build/test time.

- **react-native**: React Native primitives in JavaScript, Vitest + @testing-library/react. Render `Text` and assert via `screen.getByText(...)` — RN web maps `Text` to a `<div>` so DOM testing-library queries work normally. Press events: use `fireEvent.click(...)` (RN web translates `onPress` → click).
- **react-native-ts**: Same as above with TypeScript. Types from `@types/react-native` (style objects: `ViewStyle`, `TextStyle`, `ImageStyle`).

Sample challenges live under `challenges/challenge-samples/react-native-example-challenge/` and `challenges/challenge-samples/react-native-ts-example-challenge/`. Copy their `package.json` when bootstrapping a new mobile challenge — they ship `react`, `react-dom`, `react-native-web`, plus the TS variant's `@types/react-native` + `typescript`.

Ionic templates build a mobile-style app from [Ionic](https://ionicframework.com/)'s web components (tabs, lists, toggles), with Vue or React underneath. An Ionic app is a web app, so it runs in the browser preview as it is. **Only web code runs** in the preview and in the tests: never use Capacitor native plugins (camera, file system, push notifications) and never add `@capacitor/*` packages. The starter is an app with three tabs (a list of tasks, settings, about); the preview pane is often wider than a phone, so page content goes inside the `.page-content` class from `theme.css`.

- **ionic-vue**: Ionic + Vue 3 in JavaScript, Vitest + @vue/test-utils. Pages are single-file components in `views/` with `<ion-page>` as root; routes come from `createRouter` of `@ionic/vue-router` in `router.js`; the tab bar is `views/TabsPage.vue`.
- **ionic-vue-ts**: Same as above with TypeScript (`<script setup lang="ts">`, `router.ts`). Event types come from `@ionic/vue` (`ToggleCustomEvent`, `InputCustomEvent`).
- **ionic-react**: Ionic + React in JavaScript, Vitest + @testing-library/react. Pages are function components in `pages/` with `IonPage` as root; `App.jsx` holds `IonReactRouter`, `IonTabs`, the routes and the tab bar. Routing is React Router 7: `<Route path="/tasks" element={<TasksPage />} />` directly inside `IonRouterOutlet`.
- **ionic-react-ts**: Same as above with TypeScript. Event types come from `@ionic/react`.

Sample challenges live under `challenges/challenge-samples/ionic-vue-example-challenge/`, `ionic-vue-ts-example-challenge/`, `ionic-react-example-challenge/` and `ionic-react-ts-example-challenge/`. Copy their `package.json` when bootstrapping a new Ionic challenge: Ionic, its router, the icons and the framework are dependencies of the challenge, not of the test image.

### Challenge Structure

All challenges follow this standardized structure:

```
challenges/[challenge-name]/
└── templates/
    ├── [template-name]/
    │   ├── details.json                # Challenge description and examples
    │   ├── README.md                   # Challenge description (for zip export)
    │   ├── metadata.json               # Variation metadata (variationId, mainFilePath, activeFilePath)
    │   ├── package.json                # Node.js dependencies (browser challenges only)
    │   ├── preloadedFiles/             # Starter code for students
    │   │   └── preloaded files required to solve this challenge
    │   ├── preloadedFiles.json         # Config: file visibility, readonly, redacted, activeFilePath
    │   ├── solutionFiles/              # Complete solution implementation
    │   │   └── author solution files, similar with preloaded but fully implemented
    │   ├── solutionFiles.json          # Config: file visibility, readonly, redacted
    │   ├── initialTests/               # Basic test cases (5-7 tests)
    │   │   └── test files used to test the challenge, can work with multiple files
    │   ├── initialTests.json           # Config: file visibility, readonly, redacted
    │   ├── allTests/                   # Comprehensive test cases (8-12 tests)
    │   │   └── test files used to test the challenge, can work with multiple files, same tests from initialTests + more edge cases
    │   ├── allTests.json               # Config: file visibility, readonly, redacted
    │   └── exportedContent.zip         # Generated zip file for backend import
    └── [other-template-name]/
        └── [same structure as above]
```

### Configuration Files Format

Each directory has a corresponding JSON configuration file:

**preloadedFiles.json** (includes activeFilePath):

```json
{
  "folders": {},
  "files": {
    "/app.py": { "visible": true, "readonly": false, "redacted": false },
    "/main.py": { "visible": true, "readonly": false, "redacted": false }
  },
  "activeFilePath": "/app.py"
}
```

**solutionFiles.json / initialTests.json / allTests.json**:

```json
{
  "folders": {},
  "files": {
    "/app.py": { "visible": true, "readonly": false, "redacted": false },
    "/main.py": { "visible": true, "readonly": false, "redacted": false }
  }
}
```

**metadata.json**:

```json
{
  "variationId": "placeholder-variation-id",
  "mainFilePath": "/main.py",
  "activeFilePath": "/app.py"
}
```

- **variationId**: Placeholder ID (replaced during upload) or actual variation ID from server
- **mainFilePath**: Path to entry point file for "Run" button (terminal challenges only, omit for browser)
- **activeFilePath**: Path to file that opens first in the editor

## Write-the-Tests Challenges (`challengeMode: "tests"`)

A write-the-tests challenge flips the usual roles: the code is **given and correct**, and the solver writes the **tests**. The platform grades the solver's test file twice:

1. against the reference code in `solutionFiles/` — every test must **pass**;
2. against each **mutant** — a copy of the code with one deliberate bug — at least one test must **fail**, i.e. the mutant is "caught".

The challenge is solved when the suite passes on the reference and catches every mutant. Use this mode when the user asks for a challenge that "tests the user's tests", "write the tests", "mutation testing" or similar.

**Supported templates** (`WRITE_TESTS_TEMPLATE_KEYS` in the API): `nodejs_jest`, `nodets_jest`, `python`, `nestjs`, `fastify`, `hono`, `vanillajs_jest`, `vanillats_jest`, `react_jest`, `reactts_jest`, `vue_jest`, `vuets_jest`, `svelte`, `solidjs`, `solidjs_ts`, `angular_jest`. Any other template is rejected at creation.

### Folder structure

Same template folder as a normal challenge, plus a `mutants/` container:

```
[templateName]/
├── README.md               # the spec of the GIVEN code (see "Description" below)
├── details.json            # { title, description } — description = README.md
├── metadata.json           # activeFilePath = the solver's test file
├── solutionFiles/          # the reference code under test — CORRECT
├── solutionFiles.json
├── preloadedFiles/         # the solver's starter test file (+ main/entry scaffolding)
├── preloadedFiles.json     # activeFilePath = the starter test file
├── allTests/               # the author's reference suite (never shown as the answer)
├── allTests.json
├── initialTests.json       # { "folders": {}, "files": {} } — no initialTests/ folder
├── mutants/
│   ├── mutants.json        # { "<key>": { "label", "description" } } shown to the solver
│   └── <mutant-key>/       # one folder per mutant, files at the SAME relative paths
│       └── src/app.ts      #   as in solutionFiles/ — they overlay the reference
└── mutants.json            # file manifest of the container (folders + files)
```

- **`solutionFiles/`** holds the correct code; the solver can read it (the README says where). It is swapped for each mutant during grading.
- **`preloadedFiles/`** holds only the solver's test file (e.g. `sum.test.js`, `test_clamp.py`, `App.spec.js`) with **one** passing happy-path test and the comment `// Add tests until every hidden bug is caught.`, plus the same non-test scaffolding a normal variation of that template ships (`main.js` / `main.py` for terminal templates, the hidden `index.*` entry and `index.html` for browser templates).
- **`allTests/`** is the author's reference suite, named `*.reference.test.*` / `*.reference.spec.*` / `test_*_reference.py`. It must pass on the reference and catch **every** mutant — it is the proof that the challenge is solvable.
- **`initialTests.json`** is empty and there is **no** `initialTests/` folder; the first-N-tests rule of normal challenges does not apply here.
- **`mutants/<key>/`** contains only the files that differ from `solutionFiles/`, at the same relative path (`mutants/rounds-down/app.js`, `mutants/no-rounding/src/discount.service.ts`). A mutant folder that contains a file with a new path is an error.
- **`mutants/mutants.json`** gives every mutant a short `label` and a one-sentence `description` of the bug; the solver sees these after a run, so describe the symptom, not the fix.
- **Root `mutants.json`** is the file manifest of the container, in the same shape as `solutionFiles.json`: one `folders` entry per mutant folder and one `files` entry per file, including `"/mutants.json"` itself. The zip importer only reads the container when this file is present.

### Mutant design rules

- **Three mutants** per challenge as a rule, **up to five** for a harder or capstone challenge (one per rule it tests). Each one is a **single, small change** (a flipped comparison, a missing guard, `Math.floor` for `Math.ceil`, a dropped `* 2`) that breaks exactly **one** rule written in the README.
- Every mutant must be **detectable from the README alone**: if the description does not state the rule a mutant breaks, the solver cannot know it is a bug.
- The mutants must be **different**: no two may be caught by exactly the same assertions.
- The starter test must pass on the reference and should catch **few or none** of the mutants — otherwise there is nothing left to write.
- Keep mutants behaviour-level, never cosmetic (no renamed variables, no reformatted code, no changed error messages the tests do not look at).

### How the tests are written

Three files are written per variation, all in the template's normal test style (see "Test Structure by Template"):

1. **Starter test** (`preloadedFiles/<name>.test.*` / `.spec.*` / `test_<name>.py`) — what the solver opens: the imports they need, **one** passing happy-path test, and the comment `// Add tests until every hidden bug is caught.` (`# ...` in Python).
2. **Reference suite** (`allTests/<name>.reference.test.*`) — the same imports, a `describe` named `"<Subject> (reference suite)"`, one test per README rule. It must pass on `solutionFiles/` and fail on every mutant.
3. **Mutants** (`mutants/<key>/<same path as in solutionFiles>`) — a full copy of the code file with one change.

Both test files import the code under test with a **relative path from the test file**, exactly as if the code sat next to it (`./sum`, `./src/app`, `./App.vue`, `challenge.clamp` in Python) — at grading time the reference or a mutant is laid out there.

**Node.js/Jest** (`nodejs_jest`) — `require` + Jest globals:

```js
// preloadedFiles/sum.test.js — the starter
const { sum } = require('./sum');

describe('sum', () => {
  it('adds two numbers', () => {
    expect(sum(1, 2)).toBe(3);
  });

  // Add tests until every hidden bug is caught.
});
```

```js
// allTests/sum.reference.test.js — the reference suite
const { sum } = require('./sum');

describe('sum (reference suite)', () => {
  it('adds negative numbers correctly', () => {
    expect(sum(-2, -3)).toBe(-5);
    expect(sum(-2, 5)).toBe(3);
  });

  it('throws a TypeError for non-number input', () => {
    expect(() => sum('1', 2)).toThrow(TypeError);
    expect(() => sum(1, undefined)).toThrow(TypeError);
  });
});
```

```js
// mutants/type-coercion/sum.js — one mutant: the type guard is gone
function sum(a, b) {
  return Number(a) + Number(b);
}

module.exports = { sum };
```

**Node.js/Jest + Express** (`nodejs_jest`) — `supertest` drives the exported app, no `listen()`:

```js
const request = require('supertest');
const { app } = require('./app');

describe('POST /shipping/quote', () => {
  it('charges the base cost for a 1 kg parcel', async () => {
    const response = await request(app).post('/shipping/quote').send({ weightKg: 1 });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ cost: 5 });
  });
});
```

**NodeTS/Jest** (`nodets_jest`) — ES imports, Jest globals, typed code under test:

```ts
import { chunk } from './chunk';

describe('chunk (reference suite)', () => {
  it('keeps a shorter trailing chunk', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('throws a RangeError for non-positive sizes', () => {
    expect(() => chunk([1], 0)).toThrow(RangeError);
  });
});
```

**Python/pytest** (`python`) — import from `challenge.<module>`, `@m.describe` / `@m.it`, `pytest.raises` for errors:

```python
import pytest
from pytest import mark as m
from challenge.clamp import clamp


@m.describe("clamp (reference suite)")
class TestClampReference:
    @m.it("Clamps values below the lower bound up to low")
    def test_below_low(self):
        assert clamp(-5, 0, 10) == 0

    @m.it("Raises ValueError when low is greater than high")
    def test_invalid_range(self):
        with pytest.raises(ValueError):
            clamp(5, 10, 0)
```

**NestJS** (`nestjs`) — Vitest imports, `reflect-metadata` first, a `TestingModule` per test, call the controller directly:

```ts
import 'reflect-metadata';
import { describe, it, expect, beforeEach } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DiscountController } from './src/discount.controller';
import { DiscountService } from './src/discount.service';

describe('DiscountController (reference suite)', () => {
  let controller: DiscountController;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [DiscountController],
      providers: [DiscountService]
    }).compile();
    controller = moduleRef.get<DiscountController>(DiscountController);
  });

  it('rejects a percent above 100', () => {
    expect(() => controller.apply('100', '150')).toThrow(BadRequestException);
  });
});
```

**Fastify** (`fastify`) — Vitest, a fresh `buildApp()` per test, `app.inject()`, close it afterwards:

```ts
import { describe, it, expect, afterEach } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from './src/app';

describe('POST /cart/total (reference suite)', () => {
  let app: FastifyInstance;

  afterEach(async () => {
    await app?.close();
  });

  it('rejects an empty cart with 400', async () => {
    app = buildApp();
    const response = await app.inject({ method: 'POST', url: '/cart/total', payload: { items: [] } });
    expect(response.statusCode).toBe(400);
  });
});
```

**Hono** (`hono`) — Vitest, `app.request()` with an encoded query:

```ts
import { describe, it, expect } from 'vitest';
import { app } from './src/app';

describe('GET /slug (reference suite)', () => {
  it('lowercases the text', async () => {
    const response = await app.request(`/slug?text=${encodeURIComponent('DojoCode')}`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ slug: 'dojocode' });
  });
});
```

**Browser templates** — Testing Library, queries by text and role, interactions through `fireEvent`:

```js
// vue_jest — allTests/App.reference.spec.js
import '@testing-library/jest-dom/jest-globals';
import { render, fireEvent } from "@testing-library/vue";
import { describe, expect, it } from '@jest/globals';
import { screen } from "@testing-library/dom";

import Counter from "./App.vue";

const button = (name) => screen.getByRole("button", { name });

describe('Counter (reference suite)', () => {
  it("never goes below zero", async () => {
    render(Counter);
    expect(button("Decrement")).toBeDisabled();
    await fireEvent.click(button("Decrement"));
    expect(screen.getByText("Count: 0")).toBeInTheDocument();
  });
});
```

The other browser templates change only the render call and the imports:

- **react_jest**: `import { cleanup, render, screen, fireEvent } from '@testing-library/react';`, `afterEach(cleanup);`, `render(<App />)`. **reactts_jest** tests are `.ts`, so they render with `render(React.createElement(App))` and cast inputs: `screen.getByPlaceholderText("...") as HTMLInputElement`.
- **vuets_jest**: same as `vue_jest`, typed helpers (`const input = (): HTMLInputElement => ...`).
- **svelte**: `import { render, screen, fireEvent, cleanup } from "@testing-library/svelte";`, `afterEach(() => cleanup());`, `render(App)`.
- **solidjs / solidjs_ts**: Vitest globals, `import { render, screen, fireEvent } from '@solidjs/testing-library';`, `render(() => <App />)`.
- **angular_jest**: `import { render, screen, fireEvent } from '@testing-library/angular';`, `await render(AppComponent)`, and `toBeTruthy()` instead of the jest-dom matchers.
- **vanillajs_jest / vanillats_jest**: no Testing Library — rebuild the page and mount before each test, then use plain DOM queries:

  ```js
  import { createCounter } from './counter';

  describe('counter.js (reference suite)', () => {
    beforeEach(() => {
      document.documentElement.innerHTML = globalThis.htmlContent;
      createCounter(document.getElementById('app'));
    });

    test('increments by one', () => {
      const [, increment] = document.querySelectorAll('button');
      increment.click();
      expect(document.querySelector('p').textContent).toEqual('Count: 1');
    });
  });
  ```

The full, verified files for every template are in the samples listed below.

### Description (README.md)

Same backbone as every challenge — an **intro**, `### Rules & clarifications`, `### Examples` and no other `###` heading — but it specifies the **given code**, not a task to implement:

- **Intro**: name the file with the correct code and the solver's test file, the test tools (Jest, Vitest, pytest, `supertest`, `app.inject()`, `app.request()`, `@nestjs/testing`, Testing Library, ...), then one sentence explaining the grading: "Your tests run against the real `sum.js` and against several hidden **buggy copies** of it (mutants). A strong test suite passes on the real one and fails on every buggy one." Browser challenges may show the rendered HTML in a fenced block, like `vuejs-example-challenge`.
- **Rules & clarifications**: one bullet per behaviour of the reference code (every rule a mutant breaks must be here), then the grading rules (pass on the reference, fail on every mutant), template-specific test hints, and a last hint naming the areas to probe without naming the bugs: "A single assertion on `sum(1, 2)` catches almost nothing: cover **negative numbers** and **invalid input** too."
- **Examples**: the reference behaviour, one bullet each, in the forms of the style guide — a function call ("`sum(1, 2)` returns `3`", "`sum("1", 2)` throws `TypeError`"), an HTTP request ("`GET /slug?text=DojoCode` answers status `200` and `{ "slug": "dojocode" }`", "A request with the body `{ "weightKg": 1 }` answers status `200` and `{ "cost": 5 }`"), or a UI interaction ("Click **Increment** twice, then **Decrement** → `Count: 1`"). Verify every example against the reference with a script.

- **Never** describe a bug, say how many buggy copies there are, or give a ready test. The last hint names the areas to probe, not the bugs.

The wording follows `style/challenge-description-style.md` like every other description.

Example — `challenge-samples/nodejs-write-the-tests-example-challenge/README.md`:

```markdown
The function `sum(a, b)` in `sum.js` is already written and **correct**. This is the reverse of a usual challenge: write the **Jest tests** in `sum.test.js` that prove it works.

Your tests run against the real `sum.js` and against several hidden **buggy copies** of it (mutants). A strong test suite passes on the real one and fails on every buggy one.

### Rules & clarifications

- `sum(a, b)` returns `a + b` when **both** arguments are numbers.
- It throws a **`TypeError`** when either argument is not a number, including numeric strings such as `"1"` and `undefined`.
- Your tests must **pass** against the reference `sum.js`.
- Your tests must **fail** against **every** hidden mutant; each one breaks one rule above.
- Only your test file is graded: `sum.js` is swapped for each mutant when your tests run.
- A single assertion on `sum(1, 2)` catches almost nothing: cover **negative numbers** and **invalid input** too.

### Examples

- `sum(1, 2)` returns `3`
- `sum(-2, -3)` returns `-5`
- `sum("1", 2)` throws `TypeError`
```

A browser example with the rendered HTML block is `challenge-samples/vuejs-write-the-tests-example-challenge/README.md`.

### Samples (one per supported template)

| Template | Sample folder (`challenges/challenge-samples/…`) | Code under test |
|---|---|---|
| `nodejs_jest` | `nodejs-write-the-tests-example-challenge` | `sum(a, b)` |
| `nodejs_jest` + Express | `nodejs-express-write-the-tests-example-challenge` | Express `POST /shipping/quote`, tested with `supertest` |
| `nodets_jest` | `nodets-write-the-tests-example-challenge` | `chunk(list, size)` |
| `python` | `python-write-the-tests-example-challenge` | `clamp(value, low, high)`, pytest |
| `nestjs` | `nestjs-write-the-tests-example-challenge` | discount controller + service, `@nestjs/testing` |
| `fastify` | `fastify-write-the-tests-example-challenge` | `POST /cart/total`, `app.inject()` |
| `hono` | `hono-write-the-tests-example-challenge` | `GET /slug`, `app.request()` |
| `vanillajs_jest` | `vanilla-js-write-the-tests-example-challenge` | counter widget, plain DOM + jsdom |
| `vanillats_jest` | `vanilla-ts-write-the-tests-example-challenge` | todo list widget, plain DOM + jsdom |
| `react_jest` / `reactts_jest` | `reactjs-…` / `reactts-write-the-tests-example-challenge` | counter / todo list |
| `vue_jest` / `vuets_jest` | `vuejs-…` / `vuets-write-the-tests-example-challenge` | counter / todo list |
| `svelte` | `svelte-write-the-tests-example-challenge` | counter |
| `solidjs` / `solidjs_ts` | `solidjs-…` / `solidjs_ts-write-the-tests-example-challenge` | counter / todo list (Vitest) |
| `angular_jest` | `angular-write-the-tests-example-challenge` | counter component |

Template notes:

- **Express** is not preinstalled in `nodejs_jest`/`nodets_jest` (`supertest` is — it ships in the `nodejs-jest` image): add `express` (and `@types/express` on `nodets_jest`) with `update_challenge_dependencies` **before the final upload** — installing a dependency afterwards can reset the variation to the template's default files. Export the `app` from `app.js` without calling `listen()`, so tests drive it through `request(app)`.
- **`index.*` is the preview entry** on `nodejs_jest`/`nodets_jest`: the editor runs `node --watch index.js` / `tsx watch index.ts`, so a variation without one fails with "Cannot find module index.js" and the preview and the API tester stay dead. Ship `index.*` that calls `listen(3000)` and keep `main.*` (the `mainFilePath`) as the **Run** button's demo.
- **`nodets_jest` imports CommonJS with `import x = require('express')`.** The platform tsconfig has `allowSyntheticDefaultImports` but no `esModuleInterop`, so `import express from 'express'` compiles and then crashes at runtime; `import * as express` works under ts-jest but breaks the `tsx` preview. The same goes for `supertest`.
- **In `nodejs_jest` tests `jest` is a global**: destructure only `describe`/`it`/`expect` from `@jest/globals`, or the file dies with `Identifier 'jest' has already been declared`. In `nodets_jest` import `jest` from `@jest/globals` as usual.
- **A TypeScript mutant must still type-check.** ts-jest type-checks the test run, so a mutant with a type error fails the whole run and counts as killed whatever the solver wrote — add the cast the mutant needs (e.g. `return { email } as User;`).
- **Browser** samples ship the same `package.json` as their normal sample (rule 5 below). The vanilla templates have no Testing Library: tests reset the page from `globalThis.htmlContent` in `beforeEach` and use plain DOM queries.
- **Backend** templates (`nestjs`, `fastify`, `hono`) test with Vitest and need no `package.json`.

### Verify before uploading

Run the checker on every variation — it lays the files out the way the grader does and fails loudly if the challenge is not solvable or a mutant slips through:

```bash
WTT_ENV=<folder with node_modules> node tools/write-the-tests/verify.mjs challenges/<slug>/templates/<template>
```

It checks that the reference suite passes on `solutionFiles/`, that the starter test passes on it too, and that the reference suite fails on every `mutants/<key>/` overlay; it also prints which mutants the starter test already catches. `WTT_ENV` needs `vitest`, `supertest`, `express`, `fastify`, `hono`, `@nestjs/common|core|testing|platform-express`, `reflect-metadata`, `unplugin-swc` and `@swc/core`; Python runs with the local `pytest`. The browser templates are not covered by the checker — verify those on the platform.

### Creating it on the platform

Follow the normal "Challenge Creation Workflow with MCP Commands", with these differences:

1. **Ask first** (Challenge Creation Rules, rule 0): confirm the user wants a write-the-tests challenge and pick a supported template.
2. `create_challenge` with **`challengeMode: "tests"`** in addition to the usual fields. The mode is **create-only** — `update_challenge_info` cannot switch it — so a challenge created without it must be deleted and recreated. The API rejects the mode on a template outside the supported list.
3. `add_variation` for the other templates — each new variation **inherits** the challenge's mode, nothing extra to pass.
4. `node createExportContent.js <template-dir>` — for a folder with `mutants/` it checks the container (a label for every mutant, every mutant file overlays a file in `solutionFiles/`, a non-empty `allTests/`), **rebuilds the root `mutants.json` manifest** from the folder and writes an empty `initialTests.json` when missing; it refuses to zip a broken container. Then `prepare_file_upload` + `uploadChallengeFiles.js` as usual, default variation last. The importer reads the container because the root `mutants.json` is in the zip.
5. Validate with `run_all_tests_preloaded` (the starter test) and, once per new language or test feature, the reference suite swapped into the starter slot — see the write-the-tests note under step 13 of the workflow. `run_all_tests` on the author's solution answers "No tests were found" by design.

Downloading works the same way too: `downloadChallengeFiles.js` extracts `mutants/` and `mutants.json` with the rest and flags the variation as write-tests.

## Challenge Creation Rules

### 0. Ask Which Kind of Challenge First

Every new challenge is one of two kinds, and the kind is **fixed at creation** — it cannot be changed later. Unless the user already said which one, **ask before generating anything**:

- **Write the code** (default, `challengeMode: "code"`): the solver implements the solution, the author's tests check it. Every template supports it.
- **Write the tests** (`challengeMode: "tests"`): the code is given and correct, the solver writes the tests, and they are graded against hidden buggy copies (mutants). See "Write-the-Tests Challenges" above.

Words like "write the tests", "test the user's tests", "mutation testing" or "the solver writes Jest/pytest tests" mean write-the-tests — confirm instead of asking an open question. When the answer is write-the-tests:

- offer **only** the supported templates: `nodejs_jest`, `nodets_jest`, `python`, `nestjs`, `fastify`, `hono`, `vanillajs_jest`, `vanillats_jest`, `react_jest`, `reactts_jest`, `vue_jest`, `vuets_jest`, `svelte`, `solidjs`, `solidjs_ts`, `angular_jest`. If the user names another one, say it does not support write-the-tests and suggest the closest supported template;
- generate from the matching `*-write-the-tests-example-challenge` sample, not from the normal sample;
- remember the mode: it is sent as `challengeMode: "tests"` in the `create_challenge` call (step 8 of "Challenge Creation Workflow with MCP Commands").

### 1. Template-Specific Generation

- When instructed to "generate a terminal/browser challenge in [templateName]", create files **only** in `/challenges/[challenge-name]/templates/[templateName]`
- Each template is independent and self-contained
- Do not create files in other templates unless explicitly requested
- When instructed to "generate translation for [challenge-name] in [templateName]", you will proceed to generate it inside the `/challenges/[challenge-name]/templates/[templateName]`

### 2. All Translations Generation

- Only when explicitly instructed to "generate for all translations" should you create files for all available templates
- Currently supports terminal templates: nodejs-jest, nodets-jest, python, php, java, ruby, rust, c, cpp, csharp, go, solidity
- Currently supports browser templates: vuejs-jest, vuets-jest, reactjs-jest, reactts-jest, svelte-jest, vanillajs-jest, vanillats-jest, angular-jest, solidjs, solidjs_ts
- Currently supports full-stack templates: nextjs, nextjs_ts, astro, astro_ts, sveltekit, sveltekit_ts, remix, remix_ts
- Currently supports backend templates: nestjs, fastify, hono
- Currently supports database templates: pglite, sqlite
- Currently supports mobile templates: react-native, react-native-ts, ionic-vue, ionic-vue-ts, ionic-react, ionic-react-ts

### 3. Export Content Generation

- **After generating challenge files**, always run the `createExportContent.js` script to create the `exportedContent.zip` file
- This ensures the challenge is properly packaged for distribution and matches the frontend's ZIP format

### 4. README.md Requirement

- **Every template folder must contain a `README.md` file** (`challenges/[challenge-name]/templates/[template-name]/README.md`)
- The `README.md` content **must match the `description` field from `details.json`** (same markdown text)
- The `README.md` must **not be empty** — it is required by the `createExportContent.js` script and is included in the exported zip
- **Always create or verify `README.md` exists before running `createExportContent.js`** or any update/upload workflow

### 5. Browser / Full Stack / Mobile Challenge Package Setup

When creating browser, full-stack, or mobile challenges, copy `package.json` from the matching sample directory. Backend (nestjs / fastify / hono) and database (pglite / sqlite) challenges do NOT need a `package.json` — their deps are baked into the Docker image / template seed.

1. **Create challenge directory structure**: `challenges/[challenge-name]/templates/[templateName]/`
2. **Copy package.json from sample directory inside new directory**: Copy package.json from the corresponding sample challenge:

   **Browser:**
   - **Vue.js**: Copy from `challenges/challenge-samples/vuejs-example-challenge/package.json`
   - **Vue.js TypeScript**: Copy from `challenges/challenge-samples/vuets-example-challenge/package.json`
   - **React.js**: Copy from `challenges/challenge-samples/reactjs-example-challenge/package.json`
   - **React.js TypeScript**: Copy from `challenges/challenge-samples/reactts-example-challenge/package.json`
   - **Svelte**: Copy from `challenges/challenge-samples/svelte-example-challenge/package.json`
   - **VanillaJS**: Copy from `challenges/challenge-samples/vanilla-js-example-challenge/package.json`
   - **VanillaTS**: Copy from `challenges/challenge-samples/vanilla-ts-example-challenge/package.json`
   - **Angular**: Copy from `challenges/challenge-samples/angular-example-challenge/package.json`
   - **SolidJS**: Copy from `challenges/challenge-samples/solidjs-example-challenge/package.json`
   - **SolidJS TypeScript**: Copy from `challenges/challenge-samples/solidjs_ts-example-challenge/package.json`

   **Full Stack:**
   - **Next.js**: Copy from `challenges/challenge-samples/nextjs-example-challenge/package.json`
   - **Next.js TypeScript**: Copy from `challenges/challenge-samples/nextjs_ts-example-challenge/package.json`
   - **Astro**: Copy from `challenges/challenge-samples/astro-example-challenge/package.json`
   - **Astro TypeScript**: Copy from `challenges/challenge-samples/astro_ts-example-challenge/package.json`
   - **SvelteKit**: Copy from `challenges/challenge-samples/sveltekit-example-challenge/package.json`
   - **SvelteKit TypeScript**: Copy from `challenges/challenge-samples/sveltekit_ts-example-challenge/package.json`
   - **Remix**: Copy from `challenges/challenge-samples/remix-example-challenge/package.json`
   - **Remix TypeScript**: Copy from `challenges/challenge-samples/remix_ts-example-challenge/package.json`

   **Mobile:**
   - **React Native**: Copy from `challenges/challenge-samples/react-native-example-challenge/package.json`
   - **React Native TypeScript**: Copy from `challenges/challenge-samples/react-native-ts-example-challenge/package.json`
   - **Ionic Vue**: Copy from `challenges/challenge-samples/ionic-vue-example-challenge/package.json`
   - **Ionic Vue TypeScript**: Copy from `challenges/challenge-samples/ionic-vue-ts-example-challenge/package.json`
   - **Ionic React**: Copy from `challenges/challenge-samples/ionic-react-example-challenge/package.json`
   - **Ionic React TypeScript**: Copy from `challenges/challenge-samples/ionic-react-ts-example-challenge/package.json`

   **Backend & Database — no package.json needed:**
   - **NestJS** (`challenges/challenge-samples/nestjs-example-challenge`) — deps in Docker image
   - **Fastify** (`challenges/challenge-samples/fastify-example-challenge`) — deps in Docker image
   - **Hono** (`challenges/challenge-samples/hono-example-challenge`) — deps in Docker image
   - **PGlite** (`challenges/challenge-samples/pglite-example-challenge`) — deps in Docker image (`@electric-sql/pglite`, `@dojocode/sql-test-helpers`)
   - **SQLite** (`challenges/challenge-samples/sqlite-example-challenge`) — deps in Docker image (`@sqlite.org/sqlite-wasm`, `@dojocode/sql-test-helpers`)

_Note: Package files are pre-configured in samples with only core framework packages. Testing dependencies (@testing-library, jest, vitest, etc.) are already included in the Docker images._

### 6. Challenge Naming Convention

- Use kebab-case for challenge names: `valid-parentheses-challenge`, `two-sum-challenge`
- Challenge names should be descriptive and indicate the problem type

## File Requirements

### details.json

Contains the challenge title and description for one template. The description of a challenge is the same problem in every template; only the language-specific details (file names, signatures, syntax shown in rules) differ.

**Wording — mandatory.** Before writing or editing any description, read [`style/challenge-description-style.md`](style/challenge-description-style.md) and follow it. A description reads like an exercise from a school textbook, not like generated text:

- **Fixed shape**: the statement (optional context — 1-2 sentences for beginners, at most a short paragraph of facts for the higher levels — then the task in **one** sentence, and nothing else before the first heading), `### Input and output` (only when the task sentence cannot carry the data), `### Rules & clarifications`, `### Examples`. No other `###` heading, except `### What the tests check` for structure checks.
- **Textbook openings**: "Write a program that reads … and prints …", "Write the function `name(params)`, which receives … and returns …", "Build a `Name` component that shows …", "When the **Save** button is clicked, …". Never "Your task is to…", "In this challenge…", "Implement a solution…".
- **Every value has a name, a type and its limits**, written next to the name: "a natural number `n` (`1 ≤ n ≤ 100`)". Types are stated **once**: no separate typed-signature line after the task sentence, and the file to write in goes last in the rules.
- **Names come from the problem** (`dependencies`, `prices`), never from the words the description itself uses (`rules`, `input`, `output`, `tests`, `result`).
- **One rule per bullet**, special cases included. Name the language ("In Python, …"), never "in this language".
- **Examples say what is given and what results**, small enough to check by hand: the ordinary case first and explained, special cases after it. For a function write "`f(7)` returns `True`", never an arrow. Every example is verified against the solution. Never show a wrong answer as an example.
- **Positions that start at 0 are called "position"** ("the number at position `n`"), never "the n-th". When the limits make the obvious solution too slow for the tests, one rule says so.
- **The level decides the size** (beginner: one requirement, short sentences, 600-1200 characters; intermediate: two or three lettered requirements; expert: a specification) — see the table in the guide.
- **No filler**: no "simply", "just", "make sure to", "note that", no learning-outcomes section, no exclamation marks, no emoji.

The guide also holds the Romanian rules and the EN → RO glossary taken from the 9th-grade Informatics textbooks (`style/textbooks/`). The platform translates descriptions into Romanian automatically, so challenge files contain **English only**; use the Romanian section when the user asks for a Romanian text or a review of a translation. Claude Code exposes the same procedure as the `challenge-description` skill.

**Critical Requirement:** Challenge descriptions must include **ALL information necessary for implementation** without requiring users to look at test files. **Users see only the initial tests while solving, never the full suite**, so the description must be completely self-contained and comprehensive; it may point at the initial tests.

**Important:** Challenge descriptions must be **concise and under 5000 characters** to ensure readability and maintainability. Focus on essential information:

- Clear problem statement
- **The function/method the tests call, with every parameter, its type and limits, and what it returns** (only required if specific functions/methods are tested in the challenge). Name it in its call form and state each type once, as the style guide shows; do not add a separate typed-signature line
- **All edge cases and error handling requirements (what errors to throw, when to throw them, error messages)**
- **Input/output format specifications (data types, constraints, validation rules)**
- **Complete examples with inputs and expected outputs for all scenarios**
- Core requirements and features
- Key implementation details the tests depend on
- Test selectors (for browser challenges): the exact texts, roles, labels or `data-testid` values the tests look for
- Sample test cases with expected behavior

**What MUST be included:**

- The exact name of the function/method, its parameter names, their types and the returned type, each stated once - **only if specific functions/methods are tested**
- All edge cases and how they should be handled
- Error messages that must be thrown (exact text)
- Input validation rules and constraints
- Output format specifications
- Multiple examples covering different scenarios
- Any special requirements or constraints

**What to avoid:**

- Vague descriptions that require reading tests to understand requirements
- Missing error handling specifications
- Incomplete examples
- Assumptions that users can infer behavior from test files

Avoid lengthy implementation details or extensive code examples that can be found in the code files themselves, but ensure all functional requirements are explicitly stated.

**Format Guidelines:**

- **Do NOT include titles or headers** (e.g., "# Title", "## Problem Description") in the description field
- The `title` field already provides the challenge name
- Start the `description` directly with the challenge content as a paragraph
- The description should immediately explain what the challenge is about

**Example:**

```json
{
  "title": "Pacman Game",
  "description": "Build a simplified Pacman game: the player moves through a maze with the arrow keys and collects dots, and each dot adds 10 points to the score.\n\n### Rules & clarifications\n\n- ..."
}
```

**Incorrect (Don't do this):**

```json
{
  "title": "Pacman Game",
  "description": "# Pacman Game: Build a Classic Arcade Game\n\n## Problem Description\n\nBuild a simplified Pacman game..."
}
```

### Preloaded Files

- Provide starter code with empty function implementations
- Include proper function signatures and return statements
- Use appropriate naming conventions for each language
- Don't add comments or hints inside preloaded files

**Exception — output-test challenges**: there is no function. The only preloaded file is the main file, holding the bare minimum the language needs to compile (`int main()`, `class Main`, ...) and a one-line comment with the task (e.g. `# Print Hello World`). See [Output Tests (Programs Without Functions)](#output-tests-programs-without-functions).

### Main Files (Terminal Challenges Only)

**Important**: All terminal challenges (nodejs-jest, python, php, java, ruby, rust, c, cpp, csharp, go, solidity) **must include a main file** in both `preloadedFiles/` and `solutionFiles/` directories. The main file enables users to run and debug their code directly using the Run button without executing the full test suite.

**Purpose**: The main file serves as an entry point that imports/calls functions from the solution file and outputs results to the console, allowing users to:

- Quickly debug without running tests
- Test functions with custom inputs
- See intermediate outputs via print/console.log statements

**Main File Requirements**:

- **Must be included in both `preloadedFiles/` and `solutionFiles/`** (same content in both)
- Should import/require the solution file and call the main function(s) with example inputs
- Should print/output the results using appropriate language-specific output methods
- Use descriptive output messages to show what is being tested

**Exception — output-test challenges**: the main file IS the solution (no separate solution file, no import), and it must print exactly the expected output — no descriptive labels. See [Output Tests (Programs Without Functions)](#output-tests-programs-without-functions).

**Main File Naming by Template**:

- **nodejs-jest**: `main.js`
- **nodets-jest**: `main.ts`,
- **python**: `main.py`
- **php**: `main.php`
- **java**: `Main.java` (in `challenge` package)
- **ruby**: `main.rb`
- **rust**: `main.rs`
- **c**: `main.c`
- **cpp**: `main.cpp`
- **csharp**: `Main.cs` (in `Challenge` namespace)
- **go**: `main.go`
- **solidity**: `Main.s.sol` (Foundry script at challenge root, extends `forge-std/Script.sol`; `run()` is the entrypoint)

**Main File Examples**:

**Node.js (main.js)**:

```javascript
const { functionName } = require("./index");

const result = functionName("example input");
console.log('functionName("example input"):', result);
```

**Python (main.py)**:

```python
from app import function_name

result = function_name('example input')
print('function_name("example input"):', result)
```

**PHP (main.php)**:

```php
<?php
require_once 'app.php';

$result = functionName('example input');
echo 'functionName("example input"): ' . $result . "\n";
```

**Java (Main.java)**:

```java
package challenge;

public class Main {
    public static void main(String[] args) {
        String result = App.functionName("example input");
        System.out.println("functionName(\"example input\"): " + result);
    }
}
```

**Ruby (main.rb)**:

```ruby
require_relative 'app'

result = function_name('example input')
puts "function_name('example input'): #{result}"
```

**Rust (main.rs)**:

```rust
mod app;
use app::function_name;

fn main() {
    let result = function_name("example input");
    println!("function_name(\"example input\"): {}", result);
}
```

**C (main.c or run.c)**:

```c
#include <stdio.h>
#include <stdlib.h>
#include "main.h"

int main() {
    char* result = longestPalindromicSubstring("example input");
    printf("longestPalindromicSubstring(\"example input\"): %s\n", result);
    free(result);
    return 0;
}
```

**Note**: If `main.c` is already used as the solution file name (as in some legacy challenges), use `run.c` as the entry point file name instead.

**C++ (main.cpp)**:

```cpp
#include <iostream>
#include "app.hpp"

using namespace std;

int main() {
    string result = longestPalindromicSubstring("example input");
    cout << "longestPalindromicSubstring(\"example input\"): " << result << endl;
    return 0;
}
```

**C# (Main.cs)**:

```csharp
namespace Challenge
{
    public class Program
    {
        public static void Main(string[] args)
        {
            string result = HelloWorld.Hello();
            Console.WriteLine(result);
        }
    }
}
```

**Go (main.go)**:

```go
package main

import "fmt"

func main() {
    result := FunctionName("example input")
    fmt.Println("FunctionName(\"example input\"):", result)
}
```

**Solidity (Main.s.sol)**:

Lives at the challenge root (next to `foundry.toml`, alongside `src/` and `tests/`). The file is a Foundry **script** that extends `forge-std/Script.sol`; its `run()` function is the entrypoint. Executed via `forge script Main.s.sol` — no anvil/local node is needed. `console.log` from `forge-std/console.sol` writes to the Run Code output panel; `vm.*` cheatcodes (e.g. `vm.prank`) are available for impersonation.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

import "forge-std/Script.sol";
import "forge-std/console.sol";
import "./src/HelloWorld.sol";

contract Main is Script {
    function run() external {
        HelloWorld instance = new HelloWorld();
        console.log(instance.helloWorld());
    }
}
```

Key layout rules for Solidity challenges:

- Contracts go under `/src/` — e.g. `/src/HelloWorld.sol`.
- Tests go under `/tests/` with the `.t.sol` extension and extend `forge-std/Test.sol` — e.g. `/tests/HelloWorld.t.sol`.
- The main script sits at the root — `/Main.s.sol` — so `mainFilePath` is `/Main.s.sol` in `metadata.json`.
- A one-line comment directly above each `function test*()` in a `.t.sol` file becomes the human-readable test label: `// ...`, `/// ...`, `/// @notice ...`, or `/// @dev ...` are all recognised.
- npm packages (OpenZeppelin, Chainlink, etc.) are auto-remapped from `node_modules/` because `foundry.toml` declares `libs = ["lib", "node_modules"]` with `auto_detect_remappings = true` — forge scans both paths and generates remappings at build time. Import as `@openzeppelin/contracts/utils/Strings.sol` directly.

**Note**: Browser challenges (vuejs-jest, vuets-jest, reactjs-jest, reactts-jest, svelte-jest, vanillajs-jest, vanillats-jest, angular-jest, solidjs, solidjs_ts), full-stack challenges (nextjs, nextjs_ts, astro, astro_ts, sveltekit, sveltekit_ts, remix, remix_ts), backend challenges (nestjs, fastify, hono), and database challenges (pglite, sqlite) do **not** require main files. Browser/full-stack templates use the framework's dev server for preview; backend templates auto-start their HTTP server; database templates auto-run their `.sql` files against an in-memory DB.

### Solution Files (solutionFiles/)

- Complete, working solution implementations
- Should pass all test cases
- Use efficient algorithms and best practices

### Test Files

- **Initial Tests**: basic test cases covering core functionality (5-7 tests)
- **All Tests**: basic tests from initial tests + comprehensive test cases including edge cases (8-12 tests total)

#### Initial Tests vs All Tests Relationship

**Initial Tests** should include:

- Basic functionality tests (happy path scenarios)
- Simple edge cases (empty input, single element)
- Core algorithm validation
- Essential user interactions (for browser challenges)

**All Tests** should include:

- **All tests from Initial Tests** (copy the same test cases)
- Additional edge cases and boundary conditions
- Complex scenarios and stress tests
- Advanced user interactions (for browser challenges)
- Error handling and validation tests

**Example progression**:

- Initial Tests: 5 tests covering basic functionality
- All Tests: Same 5 tests + 3-7 additional edge case tests = 8-12 total tests

- Use appropriate testing frameworks (Jest for Node.js, VueJS, ReactJS, pytest for Python, PHPUnit for php, Jupiter for Java, rspec for Ruby, test for Rust, Criterion for C, Catch2 for C++, xUnit for C#, testing for Go, forge-std for Solidity)
- Include descriptive test names and clear assertions

#### Test Structure by Template

**Node.js/Jest (Terminal)**:

- Use `const { describe, it, expect } = require("@jest/globals");`
- Import functions from `"./index"` (not from solutionFiles)
- Structure: `describe("Challenge Name", () => { it("test description", () => { ... }); });`
- Use descriptive test names: `"returns 'expected' for input='value'"`

**NodeTS/Jest (Terminal)**:

- Use `import { describe, expect, it } from '@jest/globals';`
- Import functions from `"./index"` (not from solutionFiles)
- Structure: `describe("Challenge Name", () => { it("test description", () => { ... }); });`
- Use descriptive test names: `"returns 'expected' for input='value'"`

**Python/pytest (Terminal)**:

- Use `from pytest import mark as m`
- Import from `challenge.app` module
- Structure: `@m.describe("Challenge Name")` class with `@m.it("test description")` methods
- Use descriptive test names: `"Should return 'expected' for input='value'"`

**Java/Jupiter (Terminal)**:

- Use `@DisplayName` annotations for class and methods
- Import static assertions: `import static org.junit.jupiter.api.Assertions.*;`
- Structure: `@DisplayName("Challenge Name")` class with `@Test @DisplayName("test description")` methods
- Use descriptive test names: `"Returns 'expected' for input='value'"`

**PHP/PHPUnit (Terminal)**:

- Use `use PHPUnit\Framework\TestCase;`
- Include author file: `require_once __DIR__ . '/App.php';`
- Structure: `@testdox` annotations for class and methods
- Use descriptive test names: `"Returns 'expected' for input='value'"`

**Ruby/RSpec (Terminal)**:

- Use `require 'rspec'` and `require_relative '../solutionFiles/App'`
- Structure: `describe "Challenge Name"` with `it "test description"` blocks
- Use descriptive test names: `"returns 'expected' for input='value'"`

**Vue.js/Jest (Browser)**:

- Use `import { render, screen, fireEvent } from "@testing-library/vue";`
- Import component from `"./ComponentName.vue"` (not from solutionFiles)
- Structure: `describe("ComponentName", () => { it("test description", () => { ... }); });`
- Use descriptive test names: `"displays the first image"`, `"has the previous button initially disabled"`

**Vue.js TypeScript/Jest (Browser)**:

- Use `import { render, fireEvent } from "@testing-library/vue";` and `import { screen } from "@testing-library/dom";`
- Use `import { describe, expect, it } from "@jest/globals";`
- Import component from `"./ComponentName.vue"` (not from solutionFiles)
- Structure: `describe("ComponentName", () => { it("test description", async () => { ... }); });`
- Use descriptive test names: `"displays the first image"`, `"has the previous button initially disabled"`
- Use `async` for test functions that involve user interactions with `await fireEvent.click()`

**React.js/Jest (Browser)**:

- Use `import { render, screen, fireEvent } from "@testing-library/react";`
- Import component from `"./ComponentName.jsx"` (not from solutionFiles)
- Structure: `describe("ComponentName", () => { it("test description", () => { ... }); });`
- Use descriptive test names: `"displays the first image"`, `"has the previous button initially disabled"`

**React.js TypeScript/Jest (Browser)**:

- Use `import { render, screen, fireEvent } from "@testing-library/react";` and `import '@testing-library/jest-dom/jest-globals';`
- Use `import { describe, expect, it, beforeEach } from '@jest/globals';`
- Import component from `"./ComponentName"` (not from solutionFiles, TypeScript files use .tsx extension)
- Structure: `describe("ComponentName", () => { it("test description", () => { ... }); });`
- Use descriptive test names: `"displays the first image"`, `"has the previous button initially disabled"`

**Svelte/Jest (Browser)**:

- Use `import { render, screen, fireEvent, cleanup } from "@testing-library/svelte";`
- Import component from `"./ComponentName.svelte"` (not from solutionFiles)
- Structure: `describe("ComponentName", () => { it("test description", () => { ... }); });`
- Use descriptive test names: `"displays the first image"`, `"has the previous button initially disabled"`
- **Timer Testing**: For components using timers/intervals, use Jest fake timers:

  ```javascript
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    cleanup();
  });

  async function advance(ms) {
    jest.advanceTimersByTime(ms);
    // allow pending microtasks to flush after advancing timers
    await Promise.resolve();
  }
  ```

- Use `await advance(time)` to advance timers in tests

**VanillaJS/Jest (Browser)**:

- Use `import { render, screen, fireEvent, cleanup } from "@testing-library/dom";`
- Import component from `"./ComponentName.js"` (not from solutionFiles)
- Structure: `describe("ComponentName", () => { it("test description", () => { ... }); });`
- Use descriptive test names: `"displays the first image"`, `"has the previous button initially disabled"`
- Use `cleanup()` in `afterEach` to clean up DOM

**VanillaTS/Jest (Browser)**:

- Use `import { render, screen, fireEvent, cleanup } from "@testing-library/dom";`
- Import component from `"./ComponentName.ts"` (not from solutionFiles)
- Structure: `describe("ComponentName", () => { it("test description", () => { ... }); });`
- Use descriptive test names: `"displays the first image"`, `"has the previous button initially disabled"`
- Use `cleanup()` in `afterEach` to clean up DOM

**Angular/Jest (Browser)**:

- Use `import { render, screen, fireEvent } from "@testing-library/angular";`
- Import component from `"./ComponentName.component.ts"` (not from solutionFiles)
- Structure: `describe("ComponentName", () => { it("test description", () => { ... }); });`
- Use descriptive test names: `"displays the first image"`, `"has the previous button initially disabled"`
- Use Angular-specific testing utilities when needed

**React Native / React Native TypeScript (Mobile)**:

- Use `import { render, screen, fireEvent } from '@testing-library/react';`
- Import component from `'./ComponentName'` (Vitest auto-resolves `.jsx` / `.tsx`)
- Source files import RN primitives from `'react-native'` (NOT `'react-native-web'`) — the Vite alias resolves at test time
- Render with plain JSX: `render(<App />);` — no factory thunk (unlike Solid)
- For press interactions, use `fireEvent.click(...)` — RN web translates `onPress` to web `click` events. **Do NOT** use `fireEvent.press`
- RN web renders `View` as a `<div>`, `Text` as a `<div>` with `dir="auto"`, and `Pressable` as a `<div>` with role/tabindex — so `screen.getByText(...)` and `screen.getByRole(...)` work normally against jsdom
- Vitest globals (`describe`, `test`, `expect`) are auto-injected via the template's `vitest.config`
- Test file extension: `.spec.jsx` for `react-native`, `.spec.tsx` for `react-native-ts`
- Use descriptive test names: `"renders 'Hello, World!'"`, `"increments count when pressing the button"`

**Ionic Vue / Ionic Vue TypeScript (Mobile)**:

- Use `import { mount } from '@vue/test-utils';` (the image has no `@testing-library/vue`)
- Import the page from `'./views/PageName.vue'`; test files sit at the root of the challenge
- Mount the page itself: `const wrapper = mount(TasksPage);`
- Find Ionic elements by tag (`wrapper.findAll('ion-item')`) or by `data-testid`
- Read the text of a row from its `ion-item` or `ion-note`, or from a plain element. Do NOT read the text of an `ion-label`: it reports it only after Ionic finished loading, later than the test reads it
- Click with `await wrapper.find('ion-item').trigger('click')`; send an Ionic event with `await wrapper.find('ion-toggle').trigger('ionChange', { detail: { checked: true } })`
- To test navigation, mount `App` with `global: { plugins: [IonicVue, router] }`, where the router uses `createMemoryHistory` from `@ionic/vue-router`, then `await flushPromises()`
- Vitest globals (`describe`, `test`, `expect`) are auto-injected; jest-dom matchers are available on `wrapper.element`
- Test file extension: `.spec.js` for `ionic-vue`, `.spec.ts` for `ionic-vue-ts`

**Ionic React / Ionic React TypeScript (Mobile)**:

- Use `import { render, screen, fireEvent } from '@testing-library/react';`
- Import the page from `'./pages/PageName'` (Vitest auto-resolves `.jsx` / `.tsx`)
- Ionic components finish loading a moment after the first render, each on its own, and a `findBy...` query waits only for the element it names. Wait for what the test reads: `await screen.findByText(...)` for a row of a list before reading the list, another `findBy...` or `await waitFor(() => expect(...))` for anything else that loads separately
- Query by text or `data-testid`, or by tag with `document.querySelectorAll('ion-item')` (`IonItem` is rendered as `<ion-item>`). Do NOT query by role: it is not reliable for Ionic components
- Click with `fireEvent.click(...)`; send an Ionic event with `fireEvent(element, new CustomEvent('ionChange', { detail: { checked: true } }))`
- Vitest globals (`describe`, `test`, `expect`) are auto-injected via the template's `vitest.config`
- Test file extension: `.spec.jsx` for `ionic-react`, `.spec.tsx` for `ionic-react-ts`

**Rust (Terminal)**:

- Use `#[cfg(test)]` module with `use crate::app::function_name as alias;`
- Structure: `#[test] fn test_name() { ... }` with doc comments `/// Description`
- Use descriptive test names: `"babad_returns_bab_or_aba"`, `"empty_string_returns_empty"`
- Import functions with aliases: `use crate::app::longest_palindromic_substring as lps;`

**C (Terminal)**:

- Use `#include <criterion/criterion.h>` and `#include "main.h"`
- Structure: `Test(functionName, test_description) { ... }`
- Use descriptive test names: `"returns_bab_or_aba_for_babad"`, `"returns_empty_for_empty_input"`
- Always free allocated memory: `free(res);`
- Use Criterion assertions: `cr_assert_str_eq()`, `cr_assert()`

**C++ (Terminal)**:

- Use `#include <catch2/catch_test_macros.hpp>` and `#include "app.hpp"`, then `using namespace std;`. Tests are written in school style too, with no `std::`.
- Structure: `TEST_CASE("description") { ... }`
- Use descriptive test names: `"babad -> 'bab' or 'aba'"`, `"empty -> ''"`
- Use Catch2 assertions: `REQUIRE()`, `REQUIRE_THAT()`

**C#/xUnit (Terminal)**:

- Use `using Xunit;`
- Structure: `public class TestClassName { [Fact(DisplayName = "test description")] public void TestMethodName() { ... } }`
- Use `namespace Challenge` for all test classes
- Use descriptive `DisplayName` attributes: `"It should return 'Hello World!'"`, `"Returns empty for null input"`
- Use xUnit assertions: `Assert.Equal()`, `Assert.True()`, `Assert.Throws<>()`

**Go (Terminal)**:

- Use `import "testing"` and `package main`
- Structure: `func TestFunctionName(t *testing.T) { t.Run("test description", func(t *testing.T) { ... }) }`
- Use `t.Run()` subtests with descriptive names: `"It should return 'Hello World!'"`, `"Returns empty for empty input"`
- Use `t.Errorf()` for test failure messages
- All test files must end with `_test.go` suffix

**Solidity/Foundry (Terminal)**:

- Use `import "forge-std/Test.sol";` and import contracts from `"../src/<ContractName>.sol"` (test files live at `/tests/`, contracts at `/src/`)
- Structure: `contract <Name>Test is Test { function setUp() public { ... } function test...() public { ... } }`
- Test file names must end with `.t.sol`; function names must start with `test` (`testFuzz*` for fuzzed, `testFail*` for expected-revert)
- Add a one-line comment directly above each test function — `// ...`, `/// ...`, `/// @notice ...`, or `/// @dev ...` — to produce a human-readable label in the results panel (otherwise the raw function name is shown)
- Use forge-std assertions: `assertEq`, `assertTrue`, `assertFalse`, `assertGt`, `assertLt`, `assertApproxEqAbs`, `assertApproxEqRel`
- Use `vm` cheatcodes for setup/impersonation: `vm.prank(addr)` for next-call sender, `vm.expectRevert(bytes("reason"))` to assert a revert, `vm.warp(ts)` / `vm.roll(bn)` for time/block override, `vm.deal(addr, amt)` for ETH balance
- `setUp()` runs before every test; `address(this)` is the test contract (becomes the deployer/owner for contracts it constructs in `setUp`)

**SolidJS / SolidJS TypeScript (Browser)**:

- Use `import { render, screen } from '@solidjs/testing-library';`
- Import component from `'./ComponentName'` (Vitest auto-resolves `.jsx` / `.tsx`)
- Render via a thunk: `render(() => <App />)` — Solid components run inside a reactive scope, so the JSX must be wrapped in a function
- Vitest globals (`describe`, `test`, `expect`) are auto-injected via `globals: true` in the template's `vitest.config`
- Use descriptive test names: `"renders 'Hello, World!'"`, `"increments count on button click"`

**Next.js / Next.js TypeScript (Full Stack)**:

- Use `import { render, screen } from '@testing-library/react';`
- Import page from `'./src/app/page'` (NOT from `./src/app/page.jsx` / `.tsx` — Vitest resolves the extension)
- Server Components render fine in tests as long as they don't call `cookies()` / `headers()` / database fetches. For Client Components, the `'use client'` directive must be at the top of the source file.
- Structure: `describe('Page', () => { test('...', () => { render(<Page />); ... }); });`
- Test file extension: `.spec.jsx` for `nextjs`, `.spec.tsx` for `nextjs_ts`

**Astro / Astro TypeScript (Full Stack)**:

- Use `import { experimental_AstroContainer as AstroContainer } from 'astro/container';` plus `import { describe, it, expect } from 'vitest';`
- Import page from `'./src/pages/index.astro'`
- Render to a string for assertions: `const html = await (await AstroContainer.create()).renderToString(Page);`
- Assert via regex on the HTML string: `expect(html).toMatch(/<h1[^>]*>\s*Hello, World!\s*<\/h1>/);`
- Test file extension: `.test.js` for `astro`, `.test.ts` for `astro_ts`

**SvelteKit / SvelteKit TypeScript (Full Stack)**:

- Use `import { render, screen } from '@testing-library/svelte';`
- Import the page from `'./src/routes/+page.svelte'`
- Render directly with the imported component reference: `render(Page);` (NO factory thunk — unlike Solid)
- Svelte 5 runes (`$state`, `$derived`, `$effect`) work the same in tests as in dev — the testing library re-renders on state changes automatically
- Test file extension: `.spec.js` for `sveltekit`, `.spec.ts` for `sveltekit_ts`

**Remix / Remix TypeScript (Full Stack)**:

- Use `import { render, screen } from '@testing-library/react';`
- Import the route component from `'./app/routes/_index'` (default export). For nested routes, e.g. `'./app/routes/posts._id'`
- Route components are plain React functions; render them with JSX: `render(<Index />);`
- For routes that use `useLoaderData()`, mock the hook or wrap with `createRemixStub` from `@remix-run/testing` (not required for the simple HelloWorld sample)
- Test file extension: `.spec.jsx` for `remix`, `.spec.tsx` for `remix_ts`

**NestJS (Backend)**:

- Use `import 'reflect-metadata';` as the very first line of the test file — decorators rely on metadata reflection
- Use `import { Test, TestingModule } from '@nestjs/testing';` plus `import { describe, it, expect, beforeEach } from 'vitest';`
- Import provider classes from their source paths: `import { AppController } from './src/app.controller';`
- Build the module via `await Test.createTestingModule({ controllers: [...], providers: [...] }).compile();` then `moduleRef.get<T>(T)` to retrieve instances
- Assert directly on the controller / service methods: `expect(controller.getHello()).toBe('Hello, World!')`
- Test file naming convention: `*.test.ts` (e.g. `app.controller.test.ts`)

**Fastify (Backend)**:

- Use `import { describe, it, expect, afterEach } from 'vitest';` and `import type { FastifyInstance } from 'fastify';`
- Import the app factory: `import { buildApp } from './src/app';`
- Build a fresh instance per test (or per spec file) and ALWAYS `await app?.close()` in `afterEach` — port leaks across spec files cause flaky CI
- Drive handlers without binding a port: `const response = await app.inject({ method: 'GET', url: '/' });`
- Assert via `response.statusCode` and `response.body` (for text) or `response.json()` (for JSON)
- Test file naming convention: `*.test.ts` (e.g. `app.test.ts`)

**Hono (Backend)**:

- Use `import { describe, it, expect } from 'vitest';`
- Import the Hono instance: `import { app } from './src/app';`
- Drive handlers without binding a port via the built-in `app.request(path, init?)` — returns a standard Web Fetch `Response`
- Assert via `response.status` (note: `status`, not `statusCode` like Fastify) and `await response.text()` or `await response.json()`
- Handlers MUST `return` `c.text()` / `c.json()` / `c.html()` — calling without returning sends an empty response
- Test file naming convention: `*.test.ts` (e.g. `app.test.ts`)

**PGlite (Database)**:

- Use `import { describe, it, expect, beforeAll } from 'vitest';`
- Use `import { createPgliteTestDb, type PgliteTestDb } from '@dojocode/sql-test-helpers/pglite';`
- In `beforeAll`, call `db = await createPgliteTestDb(import.meta.url);` — this discovers every `.sql` file alongside the test (in lex order, excluding `*.test.sql`) and executes them against a fresh in-memory PGlite instance
- All `db.query<T>(sql)` calls are **async** — `await db.query<{ message: string }>('SELECT message FROM greetings')`
- For schema introspection, use Postgres catalogs (`information_schema.columns`, `pg_type`, etc.)
- Test file naming convention: `*.test.ts` (e.g. `greetings.test.ts`)

**SQLite (Database)**:

- Use `import { describe, it, expect, beforeAll } from 'vitest';`
- Use `import { createSqliteTestDb, type SqliteTestDb } from '@dojocode/sql-test-helpers/sqlite';`
- In `beforeAll`, call `db = await createSqliteTestDb(import.meta.url);` — same auto-seed-from-`.sql` behaviour as PGlite
- `db.query<T>(sql)` is **synchronous** (unlike PGlite's async API) — `const rows = db.query<{ message: string }>('SELECT ...')`
- For schema introspection, use `sqlite_master` (`SELECT name FROM sqlite_master WHERE type='table'`) and `PRAGMA table_info('<table>')`
- Test file naming convention: `*.test.ts` (e.g. `greetings.test.ts`)

#### Test File Imports

**Important**: During test execution, author solution files are copied to the test root directory. Therefore, test files should import components/modules from the current directory, **not** from `../solutionFiles/`:

**Correct Import**:

```javascript
// Node.js/Jest
const { functionName } = require("./index");

// NodeTS/Jest
import { functionName } from "./index";

// Python/pytest
from challenge.app import function_name

// Java/Jupiter
// No imports needed - methods are called directly on App class

// PHP/PHPUnit
require_once __DIR__ . '/App.php';

// Ruby/RSpec
require_relative './App'

// Vue.js/Jest
import ComponentName from "./ComponentName.vue";

// Vue.js TypeScript/Jest
import ComponentName from "./ComponentName.vue";

// React.js/Jest
import ComponentName from "./ComponentName.jsx";

// React.js TypeScript/Jest
import ComponentName from "./ComponentName";

// Svelte/Jest
import ComponentName from "./ComponentName.svelte";

// VanillaJS/Jest
import ComponentName from "./ComponentName.js";

// VanillaTS/Jest
import ComponentName from "./ComponentName.ts";

// Angular/Jest
import ComponentName from "./ComponentName.component.ts";

// React Native / React Native TS
import App from "./App"; // Vitest auto-resolves .jsx / .tsx
// Source / test files import RN primitives from 'react-native' (Vite aliases to 'react-native-web' at build/test time)
import { View, Text } from 'react-native';

// Ionic Vue / Ionic Vue TS
import TasksPage from "./views/TasksPage.vue";

// Ionic React / Ionic React TS
import TasksPage from "./pages/TasksPage"; // Vitest auto-resolves .jsx / .tsx

// SolidJS / SolidJS TS
import App from "./App"; // Vitest auto-resolves .jsx / .tsx

// Next.js / Next.js TS
import Page from "./src/app/page"; // App Router page module

// Astro / Astro TS
import Page from "./src/pages/index.astro";
import { experimental_AstroContainer as AstroContainer } from 'astro/container';

// SvelteKit / SvelteKit TS
import Page from "./src/routes/+page.svelte";

// Remix / Remix TS
import Index from "./app/routes/_index"; // route default export

// NestJS
import { AppController } from "./src/app.controller";
import { AppService } from "./src/app.service";

// Fastify
import { buildApp } from "./src/app";

// Hono
import { app } from "./src/app";

// PGlite
import { createPgliteTestDb, type PgliteTestDb } from "@dojocode/sql-test-helpers/pglite";

// SQLite
import { createSqliteTestDb, type SqliteTestDb } from "@dojocode/sql-test-helpers/sqlite";

// Rust
use crate::app::function_name as alias;

// C
#include "main.h"

// C++
#include "app.hpp"

// C#
using Xunit; // test framework
// Classes in same namespace are auto-resolved (namespace Challenge)

// Go
// Functions in same package (package main) are auto-resolved
import "testing"

// Solidity/Foundry
import "forge-std/Test.sol";
import "../src/HelloWorld.sol";   // contracts live under /src/, tests under /tests/
// npm packages are auto-remapped from node_modules/:
import "@openzeppelin/contracts/utils/Strings.sol";
```

**Incorrect Import**:

```javascript
// ❌ Wrong - Don't import from solutionFiles
import ComponentName from "../solutionFiles/ComponentName.vue";
import ComponentName from "../solutionFiles/ComponentName.jsx";
import ComponentName from "../solutionFiles/ComponentName.tsx";
import ComponentName from "../solutionFiles/ComponentName.svelte";
import ComponentName from "../solutionFiles/ComponentName.js";
import ComponentName from "../solutionFiles/ComponentName.ts";
import ComponentName from "../solutionFiles/ComponentName.component.ts";
const { functionName } = require("../solutionFiles/index");
use crate::solutionFiles::app::function_name; // ❌ Wrong for Rust
import { functionName } from "../solutionFiles/index"; // ❌ Wrong for NodeTS
#include "../solutionFiles/main.h" // ❌ Wrong for C
#include "../solutionFiles/app.hpp" // ❌ Wrong for C++
using Challenge.solutionFiles; // ❌ Wrong for C#
import "solutionFiles/functionname" // ❌ Wrong for Go
import "../solutionFiles/src/HelloWorld.sol"; // ❌ Wrong for Solidity — use "../src/HelloWorld.sol"
```

This applies to all test files in both `initialTests/` and `allTests/` directories across all templates.

### Output Tests (Programs Without Functions)

For beginner challenges where the learner does not know functions yet ("print Hello World", "print the numbers from 1 to 10"), the tests run the learner's **whole program** and compare what it prints, instead of calling a function.

**When to use**: only for these beginner, program-style challenges, or when the user asks for them. Every other challenge keeps the regular function tests described above.

**Supported templates**: `python`, `nodejs_jest`, `nodets_jest`, `php`, `ruby`, `java`, `csharp`, `go`, `rust`, `c`, `cpp`.
**Not supported**: `solidity`, and all browser / full-stack / backend / database / mobile templates (they have no main program to run).

**How it works**: a test calls a small helper that starts the main file (the variation's `mainFilePath`), optionally feeds it stdin, and returns its stdout with trailing spaces and trailing newlines trimmed. The platform injects the helper when the tests run — **never create, upload or import a file for it** beyond what the table below shows. Compiled programs are built once before the tests; a build error makes every test fail with the compiler output.

| Template | Test file (example name) | Run the program |
| --- | --- | --- |
| `python` | `test_main.py` | `from challenge.dojo_io import run` → `run()` |
| `nodejs_jest` | `main.test.js` | `const { run } = require('dojo-io');` → `run()` |
| `nodets_jest` | `main.test.ts` | `import { run } from 'dojo-io';` → `run()` |
| `php` | `HelloWorldTest.php` | `DojoIO::run()` (no require needed) |
| `ruby` | `hello_world_spec.rb` | `DojoIO.run` (no require needed) |
| `java` | `HelloWorldTest.java` (`package challenge;`) | `DojoIO.run()` (no import needed) |
| `csharp` | `HelloWorldTest.cs` (`namespace Challenge`) | `DojoIO.Run()` (no using needed) |
| `go` | `main_test.go` (`package main`) | `DojoRun(t, "")` |
| `rust` | `hello_world_test.rs` | `use crate::dojo_io::run;` → `run("")` |
| `c` | `hello_world.test.c` | `#include "dojo_io.h"` → `dojo_run("")` |
| `cpp` | `hello_world.test.cpp` | `#include "dojo_io.hpp"` → `dojo_run()` |

To give the program input, pass it as the argument: `run("3\n4\n")`, `DojoIO.run("3\n4\n")`, `DojoRun(t, "3\n4\n")`, ...

**Example (python)**:

```python
from pytest import mark as m
from challenge.dojo_io import run


@m.describe("Hello World")
class TestHelloWorld:
    @m.it("prints Hello World")
    def test_prints_hello_world(self):
        assert run() == "Hello World"
```

**Challenge layout rules**:

- The main file is the only file: put it in both `preloadedFiles/` (stub: the minimum needed to compile plus a one-line comment with the task) and `solutionFiles/` (the full program). No separate solution file.
- `metadata.json`: `mainFilePath` and `activeFilePath` both point to the main file (`/main.py`, `/Main.java`, `/Main.cs`, ...).
- The solution prints **exactly** the expected text — no labels like `Result:`.
- Prefer programs **without input**: the Run button cannot type into the program, so a program waiting for input hangs until the run times out. Use stdin only when the user explicitly asks for an input-reading challenge.
- If the program does read input, it must not print a prompt (`System.out.print("Number: ")`, `print "Number: "`, ...): the prompt is part of stdout and breaks the comparison. Only Python is exempt — `input("Number: ")` prompts are hidden.
- The 5–7 / 8–12 test counts do not apply: a print-only program needs 1–3 tests. For programs with input, use several different inputs (and extra ones in `allTests`) so hard-coding the answer cannot pass.
- Each run is limited to 5 seconds; an infinite loop fails the test with a clear timeout message.

**Structure checks (how the program is written)**: the same helper also checks that the learner used a construct, for tasks that prescribe one ("use a for loop", "put an if inside the loop", "do not use while", "keep a running total in a variable"). The platform parses the learner's source files (never the test files) into a report, and the helper answers from it — structure checks never run the program.

| Template | Structure functions |
| --- | --- |
| `python` | `from challenge.dojo_io import run, uses, count, defines, calls, declares` → `uses("for")`, `count("if@for")`, `uses("if", scope="main")` |
| `nodejs_jest` / `nodets_jest` | `const { run, uses, count, defines, calls, declares } = require('dojo-io')` / `import { ... } from 'dojo-io'` → `uses('for')`, `uses('if', 'main')` |
| `php` | `DojoIO::uses('for')`, `DojoIO::count('if@for')`, `DojoIO::declares('$total')` (PHP names keep the `$`) |
| `ruby` | `DojoIO.uses('for')`, `DojoIO.count('if@for')`, `DojoIO.calls('puts')` |
| `java` | `DojoIO.uses("for")`, `DojoIO.count("if@for", "main")`, `DojoIO.calls("System.out.println")` |
| `csharp` | `DojoIO.Uses("for")`, `DojoIO.Count("if@for", "Main")`, `DojoIO.Calls("Console.WriteLine")` |
| `go` | `DojoUses(t, "for")`, `DojoCount(t, "if@for", "main")`, `DojoCalls(t, "fmt.Println")`, `DojoDeclares(t, "total")` |
| `rust` | `use crate::dojo_io::{run, uses, count, calls, declares};` → `uses("for")`, `count_in("if@for", "main")`, `calls("println!")` |
| `c` | `dojo_uses("for")`, `dojo_count_in("if@for", "main")`, `dojo_calls("printf")`, `dojo_declares("total")` |
| `cpp` | `dojo_uses("for")`, `dojo_count("if@for", "main")`, `dojo_calls("cout")`, `dojo_declares("total")` |

Every language has the same five checks: `uses(kind)` (true if it occurs), `count(kind)` (how many times), `defines(name)` (a function named `name` exists), `calls(name)` (a call, written as in the code: `print`, `console.log`, `System.out.println`, `cout`, `println!`), `declares(name)` (a variable named `name` is declared). The optional extra argument narrows a check to one function (`uses("if", "main")`); code outside functions is under `<file>`.

Vocabulary (identical in all languages):

- Constructs: `if`, `else-if`, `else`, `switch`, `ternary`, `for`, `for-each`, `while`, `do-while`, `loop` (any loop), `break`, `continue`, `return`, `try`, `function`, `class`, `comprehension` (Python only), `string`, `number`, `array`, `dict`, `comment`, `syntax-error`.
- Named rows: `function:<name>`, `class:<name>`, `call:<name>`, `variable:<name>` (declared — loop variables too: `for i in ...`, `for (const x of xs)`, `foreach ($xs as $x)`, `for x in ...` in Rust/Ruby, and Python `with ... as f`), `update:<name>` (assigned again, including `+=` and `++`), `parameter:<name>`, `operator:<op>` (`operator:%`, `operator:==`), `import:<module>`, `recursion:<name>`.
- Variables whatever their names: `variable` (how many are declared), `update` (how many assignments to an existing one, the `i++` of a C-style `for` included), `value:<literal>` (a variable is set to that number, text or boolean written in the code: `value:12`, `value:-1.5`, `value:Ana`, `value:true`), `use:<name>` (a declared variable is read) and `used-variable` (how many declared variables are read at least once). They take `uses` / `count` like any other row: `count("variable") >= 2`, `uses("value:12")`, `count("used-variable") >= 2`, `count("update@for") >= 1`.
  - A value is reported only when it is written in the code (`price = 12`); a computed one (`total = price * quantity`) has none — the output test covers it. A number keeps its spelling: `12.0` is `value:12.0`, not `value:12`.
  - Rust: code inside a macro call is only partly seen — an operator or an inline `{name}` inside `println!` is not reported. Compute into a variable first (`let total = price * quantity;`) and do not check operators that would sit inside the macro.
- Nesting: `<kind>@<container>` is a row inside a construct — `if@for` (an if inside a for loop), `update:total@loop`, `return@if`, `call:print@function`. Containers: every branch, loop, `switch`, `try`, `function` and `class`.
- `for` covers every for loop (Python `for in`, Go `for range`, PHP `foreach`, Ruby `each`/`times` blocks); `for-each` is the collection form only; Go's condition-only `for cond {}` counts as `while`.

Rules for structure checks:

- Use them only for what the task actually asks for, and always next to output tests: they say that a construct **exists**, not that it does the right thing.
- Give each one a clear message — it is what the learner sees: `assert uses("for"), "Use a for loop to count"`.
- Negative checks are fine: `assert not uses("while")`.
- **Do not enforce variable names.** When a task asks for variables, check that they exist, hold the right values and are used — `count("variable") >= 2`, `uses("value:12")`, `count("used-variable") >= 2` — and let the learner name them. Use `declares(name)` / `variable:<name>` / `update:<name>` only when the name itself is the requirement (a name another file or the tests import).
- Say in the task description what is checked (`for`, `if`, "two variables with the values 12 and 3"), so the learner knows what is expected.

**Reference samples**: `challenges/challenge-samples/output-tests-example-challenge/templates/<template>/` contains "Print Hello World" (output only) and `challenges/challenge-samples/structure-tests-example-challenge/templates/<template>/` contains "Count to Five" (output + structure checks), both for all 11 templates. Copy their structure when creating such a challenge.

### Browser Challenge Styling

When generating browser challenges (Vue.js, Vue.js TypeScript, React.js, React.js TypeScript, Svelte, VanillaJS, VanillaTS, Angular, SolidJS, SolidJS TypeScript), full-stack challenges (Next.js, Next.js TS, Astro, Astro TS, SvelteKit, SvelteKit TS, Remix, Remix TS), and mobile challenges (React Native, React Native TypeScript, Ionic Vue, Ionic Vue TypeScript, Ionic React, Ionic React TypeScript) always ensure the UI is elegant and modern:

- **Visual Design**: Create custom CSS with cohesive color schemes and professional aesthetics
- **Typography**: Use appropriate Google Fonts or system fonts for visual appeal
- **Color Palette**: Choose themed color palettes that match the challenge context (e.g., Dracula theme, modern gradients, professional corporate)
- **Animations**: Include smooth transitions, hover effects, and interactive feedback animations
- **Responsiveness**: Ensure mobile-friendly designs with proper breakpoints
- **User Experience**: Add visual feedback for user interactions (hover states, active states, success/error states)
- **Layout**: Use modern CSS techniques (Flexbox, Grid) for clean, organized layouts
- **Shadows & Depth**: Apply appropriate shadows, borders, and depth effects for visual hierarchy
- **Icons & Decorations**: Include relevant decorative elements when appropriate (emojis, symbols, patterns)

**Note**: Avoid generic or plain styling. Each browser challenge should be visually engaging and demonstrate modern web design principles.

**Mobile-specific (React Native, React Native TypeScript)**: Don't use plain CSS — style via `StyleSheet.create({...})` from `'react-native'`. The same style objects must compile unchanged for iOS/Android, so stick to RN style keys (`flex`, `alignItems`, `justifyContent`, `padding`, `fontSize`, `fontWeight`, `color`, `backgroundColor`, etc.) and avoid web-only properties like `gridTemplateColumns`. Use `Flex` layout primitives (`View` with `flexDirection`, `gap`) instead of CSS Grid. Press feedback should be visual via `Pressable`'s `pressed` style callback: `style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}`.

**Ionic-specific (Ionic Vue, Ionic React and their TypeScript variants)**: Build the screen from Ionic components (`ion-header`, `ion-list`, `ion-item`, `ion-card`, `ion-button`) instead of styling plain `<div>`s, and use Ionic's CSS utility classes (`ion-padding`, `ion-text-center`) and CSS variables (`--ion-color-primary`) for the look. Plain CSS goes in `theme.css`. Keep page content inside the `.page-content` class so it reads well in a wide preview pane, and never depend on native device features.

### Vue.js Component Structure

**Always use `<script setup>` syntax for Vue.js challenges (applies to both vuejs-jest and vuets-jest):**

- Use `<script setup>` instead of Options API (`export default {}`)
- Import Vue composition functions: `import { ref, computed, nextTick } from 'vue'`
- Use `ref()` for reactive state instead of `data()`
- Use `computed()` for computed properties
- Use `defineProps()` for component props
- Define functions directly as `const functionName = () => {}`
- Use template refs with `const refName = ref(null)` and bind with `ref="refName"` in template
- Access ref values with `.value` (e.g., `count.value++`)
- Access props with `props.propName`

**Example**:

```vue
<script setup>
import { ref, computed, nextTick } from "vue";

const props = defineProps({
  username: {
    type: String,
    required: true,
  },
});

const count = ref(0);
const containerRef = ref(null);

const doubleCount = computed(() => count.value * 2);

const increment = () => {
  count.value++;
  nextTick(() => {
    // DOM updated
  });
};
</script>
```

## Testing Infrastructure

### Test Execution

- Tests run in isolated Docker containers
- Results captured as `.log` files with summary output
- Browser tests (Vue.js, Vue.js TypeScript, React.js, React.js TypeScript, Svelte, VanillaJS, VanillaTS, Angular) use Jest with @testing-library
- Mobile tests (React Native, React Native TypeScript) use Vitest with @testing-library/react (RN web maps RN primitives to DOM nodes so the same testing library applies)
- Ionic tests use Vitest in jsdom: @vue/test-utils for Ionic Vue and Ionic Vue TypeScript, @testing-library/react for Ionic React and Ionic React TypeScript

**Note**: Terminal challenges (nodejs-jest, nodets-jest, python, php, Java, Ruby, Rust, C, C++, C#, Go, solidity) do not require package.json files. **Backend (nestjs, fastify, hono) and database (pglite, sqlite) challenges also skip package.json** — their dependencies are baked into the Docker image and managed via the template seed.

## Challenge Types and Examples

### Algorithm Challenges

- **Two Sum**: Find two numbers that add up to target
- **Valid Parentheses**: Check if brackets are properly matched
- **Reverse String**: Reverse a given string
- **Longest Palindromic Substring**: Find longest palindrome in string

### Data Structure Challenges

- **Binary Tree Traversal**: Implement tree traversal algorithms
- **Linked List Operations**: Manipulate linked list structures
- **Stack/Queue Operations**: Implement stack and queue functionality

### Problem-Solving Challenges

- **Array Manipulation**: Sort, search, or transform arrays
- **String Processing**: Parse, validate, or transform strings
- **Mathematical Problems**: Implement mathematical algorithms

## Best Practices

### Challenge Design

- Start with simple, clear problem statements
- Provide multiple examples with expected outputs
- Include edge cases in test suites
- Ensure challenges are byte-sized (solvable in 15-30 minutes)
- **For browser challenges**: Create thematic, visually appealing designs that enhance the learning experience
- **For TypeScript challenges**: Use proper TypeScript types and interfaces, ensure type safety in all implementations

### Code Quality

- Use consistent naming conventions
- Write clean, readable solutions
- Follow language-specific best practices
- **For browser challenges**: Write organized, maintainable CSS with proper structure and comments

### Documentation

- Write clear, concise problem descriptions, worded as `style/challenge-description-style.md` prescribes
- **CRITICAL: Include ALL implementation requirements in the description** - users cannot see test files, so every detail needed for implementation must be explicitly stated in the description
- Provide helpful examples and clarifications with complete input/output pairs
- Specify exact error messages, edge cases, and validation rules
- Use consistent formatting across all files
- Include proper file structure documentation

## Export Content Generation

### createExportContent.js Script

After generating challenge files, use the `createExportContent.js` script to create the `exportedContent.zip` file and folder structure:

```bash
node createExportContent.js challenges/[challenge-name]/templates/[template-name]
```

**What the script does:**

- ✅ Reads `details.json` for challenge description
- 📁 Processes `preloadedFiles`, `solutionFiles`, `initialTests`, `allTests` directories
- 📦 Creates `exportedContent.zip` file matching frontend's `createChallengeZipFile` format
- 📄 Generates JSON configuration files for each directory
- 📋 Copies individual files to `exportedContent` subdirectories

**Example usage:**

```bash
# After generating a Vue.js challenge
node createExportContent.js challenges/two-sum-challenge/templates/vuejs-jest

# After generating a Python challenge
node createExportContent.js challenges/two-sum-challenge/templates/python
```

## Workflow Summary

0. **Session start (first)**: Call `get_templates` with `{}`, build the keyed config (template key → `{ _id, selectedLanguage }`), and save it to `templatesConfiguration.json` (create or overwrite). Use `templatesConfiguration.json` for all template IDs thereafter.
1. **Create Challenge Structure**: Set up directories and basic files following the structure of template from samples folder.
2. **Write Problem Description**: Write the description following `style/challenge-description-style.md` (textbook wording, fixed shape, level-sized) and the content requirements under "details.json".
3. **Implement Solutions**: Write complete author solutions following the structure of template from samples folder.
4. **Create Test Suites**: Develop initial and comprehensive test cases following the structure of template from samples folder.
5. **Generate ExportedContent**: Run `createExportContent.js` script to package challenge for distribution

This system enables rapid creation of high-quality coding challenges with comprehensive testing and easy distribution capabilities.

# MCP Commands to use when finishing generating variations

## Templates configuration

Template `_id` and `selectedLanguage` for each template are stored in **`templatesConfiguration.json`** at the project root. That file is created or updated at **session start** when you call `get_templates` (see "Session start (mandatory first step)" above).

- **Read template IDs from `templatesConfiguration.json`**: For any operation that needs a template's `_id` or `selectedLanguage` (e.g. creating a challenge, adding a variation), read the value from `templatesConfiguration.json` using the template key (e.g. `nodejs-jest`, `python`, `reactjs-jest`). Do not use hardcoded IDs from this document.
- **Format**: Each key in `templatesConfiguration.json` is a template key; each value is `{ "_id": "<template id>", "selectedLanguage": "<language id>" }`.

## Challenge Creation Workflow with MCP Commands

When instructed to create an existing generated challenge, follow this workflow:

1. **Navigate to Challenge Folder**: Go to the challenge folder (`challenges/[challenge-name]/`)

2. **Check if Challenge Already Created**: Check if `challengeCreate.json` file exists in the challenge folder:
   - **If the file exists**: Return a message "Challenge already created" and stop the workflow
   - **If the file does not exist**: Continue to step 3

3. **Extract Challenge Slug**: Get the slug from the challenge folder name (the challenge name itself, e.g., `two-sum-challenge`)

4. **Check Slug Uniqueness**: Call the MCP command `check_slug_uniqueness` with:
   - `slug`: The challenge name/slug

5. **Handle Uniqueness Response**:
   - **If `isUnique` is `true`**: Continue to step 6
   - **If `isUnique` is `false`**: the slug is already used by one of **your own** challenges (slugs are unique per author) — the response says which one (`existingChallenge`: `_id`, `title`, `status`) and offers a free `suggestedSlug`. If that is the challenge you meant to recreate, tell the user instead of making a duplicate; otherwise take the suggested slug (or modify the name) and repeat step 4 (call `check_slug_uniqueness` again)

6. **Get Available Tags**: Call the MCP command `get_all_tags` to retrieve all available tags. This returns an array of tag objects:

   ```typescript
   interface Tag {
     _id: string;
     name: string;
   }
   ```

7. **Select Challenge Metadata**: Based on the challenge content and theme:
   - **Tags**: Select 3-5 tags from the available tags that best match the challenge theme (e.g., "algorithms", "strings", "arrays", "math", etc.)
   - **Estimate**: Determine how many minutes it would take for a person to solve the challenge (e.g., 10, 30, 60, 120 minutes)
   - **Default Difficulty**: Assign a difficulty level:
     - `1` = Beginner (simple concepts, straightforward implementation)
     - `2` = Intermediate (requires some problem-solving skills)
     - `3` = Expert (complex algorithms, advanced concepts)

8. **Create Challenge**: Once the slug is unique, call the MCP command `create_challenge` with:
   - `title`: The challenge title (from `details.json`)
   - `slug`: The unique challenge slug
   - `template`: The template `_id` from the first generated template variation
   - `selectedLanguage`: The `selectedLanguage` from the first generated template variation
   - `estimate`: Integer number representing minutes that would take a person to solve the challenge
   - `tags`: Array of tag objects (3-5 tags) selected from `get_all_tags` response, each containing `_id` and `name`
   - `defaultDifficulty`: Integer (1, 2, or 3) representing the difficulty level
   - `challengeMode` _(only for write-the-tests challenges)_: `"tests"`. Omit it for a normal challenge (the default is `"code"`). A challenge folder is a write-the-tests one when its template folders contain `mutants/` and a root `mutants.json`. The mode is create-only: a challenge created without it has to be deleted and recreated, and the API rejects `"tests"` on a template that does not support it.
   - `runtimeOptions` _(only for `nodejs-jest` or `nodets-jest` templates that expose an HTTP server)_: An object with:
     - `browserPreviewVisibility`: Set to `true` if Live Preview should be enabled
     - `enableApiTester`: Set to `true` if API Tester should be enabled

9. **Save Challenge Response**: After successfully creating the challenge, save the response from the `create_challenge` MCP command to `challengeCreate.json` file in the challenge folder (`challenges/[challenge-name]/challengeCreate.json`). The response already carries `_id`, `title`, `slug` and `defaultVariation` (the `_id` of the variation created for the given template/language) — no extra `get_challenge` call is needed to learn the variation id.

We only need a json like this. Two fields \_id which is the \_id of the challenge and the defaultVariation object containing the \_id of the default variation (first variation in what was the challenge created):

```json
{
  "_id": "_id of the challenge",
  "defaultVariation": {
    "_id": "690cb7c590bca759b2401415"
  }
}
```

10. **Update metadata.json with variationId**: After saving the challenge response, update the `metadata.json` file:

- Read the existing `metadata.json` from the first template folder
- Replace the `variationId` field (which has `"placeholder-variation-id"`) with the actual `defaultVariation._id` from `challengeCreate.json`
- Save the updated `metadata.json` back to `challenges/[challenge-name]/templates/[first-template-name]/metadata.json`

```json
{
  "variationId": "actual-variation-id-from-response",
  "mainFilePath": "/main.py",
  "activeFilePath": "/app.py"
}
```

11. **Template ID Lookup**: To get the `template` and `selectedLanguage`:

- Identify the name of the first variation/template generated (e.g., `nodejs-jest`, `python`, `vuejs-jest`)
- Look up this template key in **`templatesConfiguration.json`** (see "Templates configuration" above)
- Use the `_id` value as the `template` parameter
- Use the `selectedLanguage` value as the `selectedLanguage` parameter

These values are then used in the `create_challenge` request.

12. **Update the challenge first variation files**: After creation we need to update the challenge first variation files:

- **Verify Exported Content Exists**: Ensure `exportedContent.zip` file exists in the first template folder. If not, run:
  ```bash
  node createExportContent.js challenges/[challenge-name]/templates/[first-template-name]
  ```
- **Prepare upload**: Call the MCP command `prepare_file_upload` with `{}`. This returns `{ uploadId, uploadUrl }` — **capture the `uploadUrl`**.
- **Upload the zip file**: Run the `uploadChallengeFiles.js` script to upload the zip directly via REST (binary data never passes through the AI context):
  ```bash
  node uploadChallengeFiles.js <uploadUrl> <challengeId> <variationId> challenges/[challenge-name]/templates/[first-template-name]/exportedContent.zip
  ```
  Where `<uploadUrl>` is from the previous step, `<challengeId>` is the `_id` from `challengeCreate.json`, and `<variationId>` is the `defaultVariation._id` from `challengeCreate.json`.

13. **Validate challenge solution**

- Follow the **"Fully test the challenge"** section below, which includes:
  1. **Run initial tests** (author solution) — all tests must pass, no errors
  2. **Run all tests** (author solution) — all tests must pass, no errors
  3. **Run initial tests with preloaded files** — `tests` array must contain at least one test (failures are expected)
  4. **Run all tests with preloaded files** — `tests` array must contain at least one test (failures are expected)
  5. **Run challenge code** (terminal challenges only) — verify main file executes correctly with expected output. Skip for browser challenges.
  6. **Run challenge code with preloaded files** (terminal challenges only) — verify starter code runs without errors. Skip for browser challenges.

- **Write-the-tests challenges** answer the test tools with a validation result instead — `{ success, referencePassed, referenceRun, mutants: [{ key, label, killed }] }` — and have no initial tests. The test tools treat the submitted files as the **solver's tests** and run them against the reference solution and then every mutant:
  1. **Run all tests with preloaded files** — runs the starter test: expect `referencePassed: true` and most mutants `killed: false` (that is what the solver has to fix). This also proves the variation and its `mutants/` arrived intact.
  2. **Run all tests** (with the author's solution files) answers `"No tests were found in your files"` — expected, because the solution files contain no test. It does **not** validate the reference suite.
  3. **To validate the reference suite on the platform**, copy `allTests/<reference file>` over the starter test in `preloadedFiles/`, upload, run **all tests with preloaded files** — expect `success: true`, every mutant `killed: true` — then rebuild the real starter and upload again. Do this at least once per new language or per new test feature (e.g. `@pytest.mark.parametrize` under `@m.it`, typed `it.each`); `tools/write-the-tests/verify.mjs` covers the rest locally with the same runners.
  4. Skip both **initial tests** runs. Run the code runs as for any challenge of that template.

  A `referenceRun.errors` entry such as "no hidden bug variants configured" or a structural error means the `mutants/` container did not arrive — rebuild the zip with `createExportContent.js` (it validates the container and writes the manifest) and upload again. The editor's Python language server may flag `from challenge.<module> import ...` as an unknown import symbol; that is an editor warning only, the tests run.

14. **Display challenge edit link**: After all validation passes, call the MCP command `get_challenge_edit_url` with:
    - `challengeId`: The `_id` from `challengeCreate.json`
    - `variationId`: The `defaultVariation._id` from `challengeCreate.json`

    Display the returned `editUrl` to the user with a message like: "You can access the challenge by following this link: <editUrl>"

## Adding Variation Workflow with MCP Commands

When instructed to add a variation for a specific challenge (e.g., "add variation for python"), follow this workflow:

> **Write-the-tests challenges**: the new variation inherits `challengeMode: "tests"` from the challenge — `add_variation` needs nothing extra — but only a supported template can be added (see "Write-the-Tests Challenges"). Generate it from the matching `*-write-the-tests-example-challenge` sample, with the same three mutants ported to that language.

1. **Navigate to Challenge Folder**: Go to the challenge folder (`challenges/[challenge-name]/`)

2. **Check if Variation Already Exists**: Check if the template variation folder exists (e.g., `challenges/[challenge-name]/templates/python/`)

3. **Check if Variation Already Created**: Check if `metadata.json` in the variation folder has a real `variationId` (not `"placeholder-variation-id"`):
   - **If `variationId` is NOT `"placeholder-variation-id"`**: Return a warning message "Variation already created" and stop the workflow
   - **If `variationId` IS `"placeholder-variation-id"`**: Continue to step 4

4. **Lookup Template Configuration**: Look up the template name (e.g., `python`) in **`templatesConfiguration.json`** to get:
   - `template`: The `_id` value for the template
   - `selectedLanguage`: The `selectedLanguage` value for the template

5. **Get Challenge ID**: Read the `challengeId` from `challengeCreate.json` file in the challenge folder (the `_id` property)

6. **Add Variation**: Call the MCP command `add_variation` with:
   - `challengeId`: The `_id` property from `challengeCreate.json`
   - `template`: The template `_id` from step 4
   - `selectedLanguage`: The `selectedLanguage` from step 4
   - `runtimeOptions` _(only for `nodejs-jest` or `nodets-jest` templates that expose an HTTP server)_: An object with:
     - `browserPreviewVisibility`: Set to `true` if Live Preview should be enabled
     - `enableApiTester`: Set to `true` if API Tester should be enabled

7. **Update metadata.json with variationId**: After successfully adding the variation, update the `metadata.json` file:
   - Read the existing `metadata.json` from the template folder
   - Replace the `variationId` field with the `_id` from the `add_variation` response
   - Save the updated `metadata.json` back to `challenges/[challenge-name]/templates/[template-name]/metadata.json`

```json
{
  "variationId": "_id from add_variation response",
  "mainFilePath": "/main.py",
  "activeFilePath": "/app.py"
}
```

8. **Update the challenge variation files**: After adding the variation we need to update the challenge variation files:

- **Verify Exported Content Exists**: Ensure `exportedContent.zip` file exists in the template folder. If not, run:
  ```bash
  node createExportContent.js challenges/[challenge-name]/templates/[template-name]
  ```
- **Prepare upload**: Call the MCP command `prepare_file_upload` with `{}`. This returns `{ uploadId, uploadUrl }` — **capture the `uploadUrl`**.
- **Upload the zip file**: Run the `uploadChallengeFiles.js` script to upload the zip directly via REST:
  ```bash
  node uploadChallengeFiles.js <uploadUrl> <challengeId> <variationId> challenges/[challenge-name]/templates/[template-name]/exportedContent.zip
  ```
  Where `<uploadUrl>` is from the previous step, `<challengeId>` is the `_id` from `challengeCreate.json`, and `<variationId>` is the `variationId` from `metadata.json`.

**Example**: If adding a variation for `python`:

- Look up `python` in **`templatesConfiguration.json`** for `_id` and `selectedLanguage`
- Use these values in the `add_variation` request
- Update the `variationId` in `challenges/[challenge-name]/templates/python/metadata.json` with the `_id` from response

**Managing variations after creation**:

- `set_default_variation` (`challengeId` + `variationId`) makes a variation the challenge's default — the one opened when no template is picked and the `defaultVariation` in `challengeCreate.json` (update the file). The variation must belong to the challenge.
- `delete_variation` (`challengeId` + `variationId`) removes a variation with its files, tests and solution; the response lists the remaining variations and the (possibly new) default. The last variation of a challenge cannot be deleted. Delete the matching `templates/<template>/` folder locally too.
- Call `prepare_file_upload` MCP tool to get `uploadUrl`
- Run `node uploadChallengeFiles.js <uploadUrl> <challengeId> <variationId> challenges/[challenge-name]/templates/python/exportedContent.zip`

9. **Validate challenge solution**

- Follow the **"Fully test the challenge"** section below, which includes:
  1. **Run initial tests** (author solution) — all tests must pass, no errors
  2. **Run all tests** (author solution) — all tests must pass, no errors
  3. **Run initial tests with preloaded files** — `tests` array must contain at least one test (failures are expected)
  4. **Run all tests with preloaded files** — `tests` array must contain at least one test (failures are expected)
  5. **Run challenge code** (terminal challenges only) — verify main file executes correctly with expected output. Skip for browser challenges.
  6. **Run challenge code with preloaded files** (terminal challenges only) — verify starter code runs without errors. Skip for browser challenges.

10. **Display challenge edit link**: After all validation passes, call the MCP command `get_challenge_edit_url` with:
    - `challengeId`: The `_id` from `challengeCreate.json`
    - `variationId`: The variation `_id` from `metadata.json`

    Display the returned `editUrl` to the user with a message like: "You can access the challenge by following this link: <editUrl>"

## Update Challenge Files Workflow with MCP Commands

When instructed to update a challenge files for a specific template (e.g., "update challenge x files for template y"), follow this workflow:

1. **Navigate to Challenge Folder**: Go to the challenge folder (`challenges/[challenge-name]/`)

2. **Check if Challenge Was Created**: Check if `challengeCreate.json` file exists in the challenge folder:
   - **If the file does not exist**: Return a message "Challenge was not created" and stop the workflow
   - **If the file exists**: Continue to step 3

3. **Navigate to Template Folder**: Go to the specific template folder (`challenges/[challenge-name]/templates/[template-name]/`)

4. **Check if Variation Was Created**: Check if `metadata.json` in the template folder has a real `variationId` (not `"placeholder-variation-id"`):
   - **If `variationId` IS `"placeholder-variation-id"`**: Return a message "Variation was not created" and stop the workflow
   - **If `variationId` is NOT `"placeholder-variation-id"`**: Continue to step 5

5. **Get Variation ID**: Read the `metadata.json` file and extract the `variationId` property

6. **Get Challenge ID**: Read the `challengeId` from `challengeCreate.json` file in the challenge folder (the `_id` property)

7. **Verify Exported Content Exists**: Check if `exportedContent.zip` file exists in the template folder (`challenges/[challenge-name]/templates/[template-name]/exportedContent.zip`):
   - **If the file does not exist**: Run the `createExportContent.js` script first to generate the zip file:
     ```bash
     node createExportContent.js challenges/[challenge-name]/templates/[template-name]
     ```
   - **If the file exists**: Continue to step 8

8. **Prepare upload**: Call the MCP command `prepare_file_upload` with `{}`. This returns `{ uploadId, uploadUrl }` — **capture the `uploadUrl`**.

9. **Upload the zip file**: Run the `uploadChallengeFiles.js` script to upload the zip directly via REST:

   ```bash
   node uploadChallengeFiles.js <uploadUrl> <challengeId> <variationId> challenges/[challenge-name]/templates/[template-name]/exportedContent.zip
   ```

   Where `<uploadUrl>` is from step 8, `<challengeId>` is the challenge `_id` from step 6, and `<variationId>` is the variation `_id` from step 5.

10. **Validate challenge solution**

- Follow the **"Fully test the challenge"** section below, which includes:
  1. **Run initial tests** (author solution) — all tests must pass, no errors
  2. **Run all tests** (author solution) — all tests must pass, no errors
  3. **Run initial tests with preloaded files** — `tests` array must contain at least one test (failures are expected)
  4. **Run all tests with preloaded files** — `tests` array must contain at least one test (failures are expected)
  5. **Run challenge code** (terminal challenges only) — verify main file executes correctly with expected output. Skip for browser challenges.
  6. **Run challenge code with preloaded files** (terminal challenges only) — verify starter code runs without errors. Skip for browser challenges.

11. **Display challenge edit link**: After all validation passes, call the MCP command `get_challenge_edit_url` with:
    - `challengeId`: The challenge `_id` from step 6
    - `variationId`: The variation `_id` from step 5

    Display the returned `editUrl` to the user with a message like: "You can access the challenge by following this link: <editUrl>"

## Run challenge initial tests

When instructed to run the initial tests for a specific variation (e.g., "run intitial tests for challenge x for template y")

1. **Navigate to Challenge Folder**: Go to the challenge folder (`challenges/[challenge-name]/`)

2. **Check if Challenge Was Created**: Check if `challengeCreate.json` file exists in the challenge folder:
   - **If the file does not exist**: Return a message "Challenge was not created" and stop the workflow
   - **If the file exists**: Continue to step 3

3. **Navigate to Template Folder**: Go to the specific template folder (`challenges/[challenge-name]/templates/[template-name]/`)

4. **Check if Variation Was Created**: Check if `metadata.json` in the template folder has a real `variationId` (not `"placeholder-variation-id"`):
   - **If `variationId` IS `"placeholder-variation-id"`**: Return a message "Variation was not created" and stop the workflow
   - **If `variationId` is NOT `"placeholder-variation-id"`**: Continue to step 5

5. **Get Variation ID**: Read the `metadata.json` file and extract the `variationId` property

6. **Get Challenge ID**: Read the `challengeId` from `challengeCreate.json` file in the challenge folder (the `_id` property)

7. **Verify Exported Content Exists**: Check if `exportedContent.zip` file exists in the template folder (`challenges/[challenge-name]/templates/[template-name]/exportedContent.zip`):
   - **If the file does not exist**: Run the `createExportContent.js` script first to generate the zip file:
     ```bash
     node createExportContent.js challenges/[challenge-name]/templates/[template-name]
     ```
   - **If the file exists**: Continue to step 8

8. **Prepare upload**: Call the MCP command `prepare_file_upload` with `{}`. This returns `{ uploadId, uploadUrl }` — **capture the `uploadUrl`**.

9. **Upload the zip file**: Run the `uploadChallengeFiles.js` script to upload the zip directly via REST:

   ```bash
   node uploadChallengeFiles.js <uploadUrl> <challengeId> <variationId> challenges/[challenge-name]/templates/[template-name]/exportedContent.zip
   ```

   Where `<uploadUrl>` is from step 8, `<challengeId>` is the challenge `_id` from step 6, and `<variationId>` is the variation `_id` from step 5.

10. **Call Run Initial Tests**: Call the MCP command `run_initial_tests` with:

    **Required Parameters:**

- `variationId`: The variation `_id` from step 5
- `challengeId`: The challenge `_id` from step 6

11. Verify the response

- Verify if response json contains errors array and if the length of it is greater than 0
- Verify if the response json tests array is present and if some tests object from it have the property passed: false
- If errors of failed tests you will need to update the template and fix the issues (initialTests if there are problems, allTests if there are problems, preloadedFiles if there are problems and also the solutionFiles if there are issues)
- After updating and fixing the errors you will have to generate again the `exportedContent.zip`
- After regeneration of `exportedContent.zip` you will have to update the challenge again
- After update you will have to run the `run_initial_tests` again basically step **10** and redo the process until no errors and no passed failed tests

## Run challenge all tests

When instructed to run the all tests for a specific variation (e.g., "run intitial tests for challenge x for template y")

1. **Navigate to Challenge Folder**: Go to the challenge folder (`challenges/[challenge-name]/`)

2. **Check if Challenge Was Created**: Check if `challengeCreate.json` file exists in the challenge folder:
   - **If the file does not exist**: Return a message "Challenge was not created" and stop the workflow
   - **If the file exists**: Continue to step 3

3. **Navigate to Template Folder**: Go to the specific template folder (`challenges/[challenge-name]/templates/[template-name]/`)

4. **Check if Variation Was Created**: Check if `metadata.json` in the template folder has a real `variationId` (not `"placeholder-variation-id"`):
   - **If `variationId` IS `"placeholder-variation-id"`**: Return a message "Variation was not created" and stop the workflow
   - **If `variationId` is NOT `"placeholder-variation-id"`**: Continue to step 5

5. **Get Variation ID**: Read the `metadata.json` file and extract the `variationId` property

6. **Get Challenge ID**: Read the `challengeId` from `challengeCreate.json` file in the challenge folder (the `_id` property)

7. **Verify Exported Content Exists**: Check if `exportedContent.zip` file exists in the template folder (`challenges/[challenge-name]/templates/[template-name]/exportedContent.zip`):
   - **If the file does not exist**: Run the `createExportContent.js` script first to generate the zip file:
     ```bash
     node createExportContent.js challenges/[challenge-name]/templates/[template-name]
     ```
   - **If the file exists**: Continue to step 8

8. **Prepare upload**: Call the MCP command `prepare_file_upload` with `{}`. This returns `{ uploadId, uploadUrl }` — **capture the `uploadUrl`**.

9. **Upload the zip file**: Run the `uploadChallengeFiles.js` script to upload the zip directly via REST:

   ```bash
   node uploadChallengeFiles.js <uploadUrl> <challengeId> <variationId> challenges/[challenge-name]/templates/[template-name]/exportedContent.zip
   ```

   Where `<uploadUrl>` is from step 8, `<challengeId>` is the challenge `_id` from step 6, and `<variationId>` is the variation `_id` from step 5.

10. **Call Run Initial Tests**: Call the MCP command `run_all_tests` with:

    **Required Parameters:**

- `variationId`: The variation `_id` from step 5
- `challengeId`: The challenge `_id` from step 6

11. Verify the response

- Verify if response json contains errors array and if the length of it is greater than 0
- Verify if the response json tests array is present and if some tests object from it have the property passed: false
- If errors of failed tests you will need to update the template and fix the issues (initialTests if there are problems, allTests if there are problems, preloadedFiles if there are problems and also the solutionFiles if there are issues)
- After updating and fixing the errors you will have to generate again the `exportedContent.zip`
- After regeneration of `exportedContent.zip` you will have to update the challenge again
- After update you will have to run the `run_all_tests` again basically step **10** and redo the process until no errors and no passed failed tests

## Run challenge initial tests with preloaded files

When instructed to run the initial tests with preloaded files for a specific variation (e.g., "run initial tests with preloaded files for challenge x for template y")

**Note**: This runs the tests using the **starter code (preloaded files)** instead of the author solution. The purpose is to verify that tests actually run and produce test results (even if some or all fail). The important thing is that tests exist in the response — not that they all pass.

1. **Navigate to Challenge Folder**: Go to the challenge folder (`challenges/[challenge-name]/`)

2. **Check if Challenge Was Created**: Check if `challengeCreate.json` file exists in the challenge folder:
   - **If the file does not exist**: Return a message "Challenge was not created" and stop the workflow
   - **If the file exists**: Continue to step 3

3. **Navigate to Template Folder**: Go to the specific template folder (`challenges/[challenge-name]/templates/[template-name]/`)

4. **Check if Variation Was Created**: Check if `metadata.json` in the template folder has a real `variationId` (not `"placeholder-variation-id"`):
   - **If `variationId` IS `"placeholder-variation-id"`**: Return a message "Variation was not created" and stop the workflow
   - **If `variationId` is NOT `"placeholder-variation-id"`**: Continue to step 5

5. **Get Variation ID**: Read the `metadata.json` file and extract the `variationId` property

6. **Get Challenge ID**: Read the `challengeId` from `challengeCreate.json` file in the challenge folder (the `_id` property)

7. **Call Run Initial Tests with Preloaded Files**: Call the MCP command `run_initial_tests_preloaded` with:

   **Required Parameters:**

- `variationId`: The variation `_id` from step 5
- `challengeId`: The challenge `_id` from step 6

8. Verify the response

- **Critical check**: Verify if the response json `tests` array is present and contains at least one test. **If the `tests` array is empty or missing, this is a problem** — it means the tests could not run at all against the preloaded files. You will need to fix the preloaded files (syntax errors, missing imports, etc.) in the `preloadedFiles/` directory, regenerate `exportedContent.zip`, update the challenge files, and re-run the tests.
- The `errors` array **may contain errors** — this is acceptable and not a problem on its own.
- Tests with `passed: false` are **EXPECTED** and **CORRECT** when running with preloaded files (the starter code does not implement the solution). It is also OK if some tests pass and some fail. The important thing is that **tests exist in the results**.
- Repeat the fix cycle only if the `tests` array is empty (no test results returned).

## Run challenge all tests with preloaded files

When instructed to run the all tests with preloaded files for a specific variation (e.g., "run all tests with preloaded files for challenge x for template y")

**Note**: This runs all tests using the **starter code (preloaded files)** instead of the author solution. The purpose is to verify that tests actually run and produce test results (even if some or all fail). The important thing is that tests exist in the response — not that they all pass.

1. **Navigate to Challenge Folder**: Go to the challenge folder (`challenges/[challenge-name]/`)

2. **Check if Challenge Was Created**: Check if `challengeCreate.json` file exists in the challenge folder:
   - **If the file does not exist**: Return a message "Challenge was not created" and stop the workflow
   - **If the file exists**: Continue to step 3

3. **Navigate to Template Folder**: Go to the specific template folder (`challenges/[challenge-name]/templates/[template-name]/`)

4. **Check if Variation Was Created**: Check if `metadata.json` in the template folder has a real `variationId` (not `"placeholder-variation-id"`):
   - **If `variationId` IS `"placeholder-variation-id"`**: Return a message "Variation was not created" and stop the workflow
   - **If `variationId` is NOT `"placeholder-variation-id"`**: Continue to step 5

5. **Get Variation ID**: Read the `metadata.json` file and extract the `variationId` property

6. **Get Challenge ID**: Read the `challengeId` from `challengeCreate.json` file in the challenge folder (the `_id` property)

7. **Call Run All Tests with Preloaded Files**: Call the MCP command `run_all_tests_preloaded` with:

   **Required Parameters:**

- `variationId`: The variation `_id` from step 5
- `challengeId`: The challenge `_id` from step 6

8. Verify the response

- **Critical check**: Verify if the response json `tests` array is present and contains at least one test. **If the `tests` array is empty or missing, this is a problem** — it means the tests could not run at all against the preloaded files. You will need to fix the preloaded files (syntax errors, missing imports, etc.) in the `preloadedFiles/` directory, regenerate `exportedContent.zip`, update the challenge files, and re-run the tests.
- The `errors` array **may contain errors** — this is acceptable and not a problem on its own.
- Tests with `passed: false` are **EXPECTED** and **CORRECT** when running with preloaded files (the starter code does not implement the solution). It is also OK if some tests pass and some fail. The important thing is that **tests exist in the results**.
- Repeat the fix cycle only if the `tests` array is empty (no test results returned).

## Run challenge code

When instructed to run the challenge code for a specific variation (e.g., "run code for challenge x for template y"), follow this workflow:

**Note**: This is NOT running tests - this executes the main file of the challenge template to verify the solution code runs correctly.

1. **Navigate to Challenge Folder**: Go to the challenge folder (`challenges/[challenge-name]/`)

2. **Check if Challenge Was Created**: Check if `challengeCreate.json` file exists in the challenge folder:
   - **If the file does not exist**: Return a message "Challenge was not created" and stop the workflow
   - **If the file exists**: Continue to step 3

3. **Navigate to Template Folder**: Go to the specific template folder (`challenges/[challenge-name]/templates/[template-name]/`)

4. **Check if Variation Was Created**: Check if `metadata.json` in the template folder has a real `variationId` (not `"placeholder-variation-id"`):
   - **If `variationId` IS `"placeholder-variation-id"`**: Return a message "Variation was not created" and stop the workflow
   - **If `variationId` is NOT `"placeholder-variation-id"`**: Continue to step 5

5. **Get Variation ID**: Read the `metadata.json` file and extract the `variationId` property

6. **Get Challenge ID**: Read the `challengeId` from `challengeCreate.json` file in the challenge folder (the `_id` property)

7. **Get Main File Path (Optional)**: Read the `metadata.json` file and extract the `mainFilePath` property if it exists

8. **Verify Exported Content Exists**: Check if `exportedContent.zip` file exists in the template folder:
   - **If the file does not exist**: Run the `createExportContent.js` script first:
     ```bash
     node createExportContent.js challenges/[challenge-name]/templates/[template-name]
     ```
   - **If the file exists**: Continue to step 9

9. **Prepare upload**: Call the MCP command `prepare_file_upload` with `{}`. This returns `{ uploadId, uploadUrl }` — **capture the `uploadUrl`**.

10. **Upload the zip file**: Run the `uploadChallengeFiles.js` script to upload the zip directly via REST:

    ```bash
    node uploadChallengeFiles.js <uploadUrl> <challengeId> <variationId> challenges/[challenge-name]/templates/[template-name]/exportedContent.zip
    ```

    Where `<uploadUrl>` is from step 9, `<challengeId>` is the challenge `_id` from step 6, and `<variationId>` is the variation `_id` from step 5.

11. **Call Run Challenge Code**: Call the MCP command `run_challenge_code` with:

    **Required Parameters:**
    - `challengeId`: The challenge `_id` from step 6
    - `variationId`: The variation `_id` from step 5

    **Optional Parameters:**
    - `mainFile`: The `mainFilePath` from step 7 (if available)

12. **Analyze the Response**:
    - Check if the response contains any errors or unexpected output
    - Verify the `consoleOutput` shows the expected results from the main file execution
    - If there are errors or the output is incorrect:
      - Fix the issues in `solutionFiles/` (the main implementation files)
      - Regenerate the `exportedContent.zip`
      - Update the challenge again
      - Run the code again to verify the fix
    - Repeat until the code runs successfully with expected output

**Example Response Analysis:**

```json
{
  "consoleOutput": "fizzBuzz(3): Fizz\nfizzBuzz(5): Buzz\nfizzBuzz(15): FizzBuzz\nfizzBuzz(2): 2\n",
  "errors": []
}
```

- If `errors` array is empty and `consoleOutput` shows expected values → Code runs correctly
- If `errors` array has items → Fix the solution files and retry
- If `consoleOutput` shows unexpected values → Debug and fix the solution logic

## Run challenge code with preloaded files

When instructed to run the challenge code with preloaded files for a specific variation (e.g., "run code with preloaded files for challenge x for template y"), follow this workflow:

**Note**: This runs the main file using the **starter code (preloaded files)** instead of the author solution. The purpose is to verify that the starter code runs without errors. There should be **no errors** when running the preloaded code.

1. **Navigate to Challenge Folder**: Go to the challenge folder (`challenges/[challenge-name]/`)

2. **Check if Challenge Was Created**: Check if `challengeCreate.json` file exists in the challenge folder:
   - **If the file does not exist**: Return a message "Challenge was not created" and stop the workflow
   - **If the file exists**: Continue to step 3

3. **Navigate to Template Folder**: Go to the specific template folder (`challenges/[challenge-name]/templates/[template-name]/`)

4. **Check if Variation Was Created**: Check if `metadata.json` in the template folder has a real `variationId` (not `"placeholder-variation-id"`):
   - **If `variationId` IS `"placeholder-variation-id"`**: Return a message "Variation was not created" and stop the workflow
   - **If `variationId` is NOT `"placeholder-variation-id"`**: Continue to step 5

5. **Get Variation ID**: Read the `metadata.json` file and extract the `variationId` property

6. **Get Challenge ID**: Read the `challengeId` from `challengeCreate.json` file in the challenge folder (the `_id` property)

7. **Call Run Challenge Code with Preloaded Files**: Call the MCP command `run_challenge_code_preloaded` with:

   **Required Parameters:**
   - `challengeId`: The challenge `_id` from step 6
   - `variationId`: The variation `_id` from step 5

   **Optional Parameters:**
   - `mainFile`: The `mainFilePath` from `metadata.json` (if available)

8. **Analyze the Response**:
   - Check if the response contains any errors
   - Verify the `consoleOutput` does not contain unexpected errors
   - If there are errors:
     - Fix the issues in `preloadedFiles/` (the starter code files)
     - Regenerate the `exportedContent.zip`
     - Update the challenge again
     - Run the code again to verify the fix
   - Repeat until the code runs successfully without errors

## Fully test the challenge

When instructed to fully test for a specific variation (e.g., "fully test for challenge x for template y")

1. **Run challenge initial tests** (with author solution) - Follow the "Run challenge initial tests" instructions above. All tests should pass (no errors, no failed tests).
2. **Run challenge all tests** (with author solution) - Follow the "Run challenge all tests" instructions above. All tests should pass (no errors, no failed tests).
3. **Run challenge initial tests with preloaded files** - Follow the "Run challenge initial tests with preloaded files" instructions above. The `tests` array must contain at least one test result. Errors are acceptable, and some or all tests may fail — the important thing is that tests exist in the results. If the `tests` array is empty, fix the preloaded files.
4. **Run challenge all tests with preloaded files** - Follow the "Run challenge all tests with preloaded files" instructions above. The `tests` array must contain at least one test result. Errors are acceptable, and some or all tests may fail — the important thing is that tests exist in the results. If the `tests` array is empty, fix the preloaded files.
5. **Run challenge code** (terminal challenges only) - Follow the "Run challenge code" instructions above to verify the main file executes correctly. **Skip this step for browser, full-stack, backend, and database challenges** (vuejs-jest, vuets-jest, reactjs-jest, reactts-jest, svelte-jest, vanillajs-jest, vanillats-jest, angular-jest, solidjs, solidjs_ts, nextjs, nextjs_ts, astro, astro_ts, sveltekit, sveltekit_ts, remix, remix_ts, nestjs, fastify, hono, pglite, sqlite) as they use browser preview, framework dev servers, or in-memory DB execution instead of a Run-button code execution.
6. **Run challenge code with preloaded files** (terminal challenges only) - Follow the "Run challenge code with preloaded files" instructions above to verify the starter code runs without errors. **Skip this step for browser, full-stack, backend, and database challenges** (vuejs-jest, vuets-jest, reactjs-jest, reactts-jest, svelte-jest, vanillajs-jest, vanillats-jest, angular-jest, solidjs, solidjs_ts, nextjs, nextjs_ts, astro, astro_ts, sveltekit, sveltekit_ts, remix, remix_ts, nestjs, fastify, hono, pglite, sqlite) as they use browser preview, framework dev servers, or in-memory DB execution instead of a Run-button code execution.

## Get Challenge from Live Platform

When instructed to get a challenge from the live DojoCode platform (e.g., "Get the live challenge with id 62a9aa5e87d07e7b5c63e69f"), follow this workflow:

1. **Extract Challenge ID**: Get the challenge ID from the instruction (e.g., `62a9aa5e87d07e7b5c63e69f`)

2. **Call Get Challenge MCP**: Call the MCP command `get_challenge` with:
   - `challengeId`: The challenge ID from step 1

3. **Extract Slug**: From the response, extract the `slug` property (e.g., `"fizz-buzz"`)

4. **Check if Challenge Already Exists Locally**: Check if a challenge folder with the slug name already exists in the `challenges/` directory:
   - **If the folder exists**: Return a message "Challenge already on local environment" and stop the workflow
   - **If the folder does not exist**: Continue to step 5

5. **Create Challenge Folder Structure**: Create the challenge folder structure:
   - Create folder: `challenges/[slug]/`
   - Create folder: `challenges/[slug]/templates/`

6. **Save Challenge Response**: Save the challenge metadata from `get_challenge` response to `challenges/[slug]/challengeCreate.json`:

   ```json
   {
     "_id": "challenge_id from response",
     "defaultVariation": {
       "_id": "first variation _id from challengeVariations array"
     }
   }
   ```

7. **Prepare Challenge Download**: Call the MCP command `prepare_challenge_download` with:
   - `challengeId`: The challenge ID from step 1

   This returns `{ downloadId, downloadUrl }` — **capture the `downloadUrl`**.

8. **Download and Extract Templates**: Run the `downloadChallengeFiles.js` script to download the zip via REST and extract all templates in one step (binary data never passes through the AI context):

   ```bash
   node downloadChallengeFiles.js <downloadUrl> challenges/[slug]/templates
   ```

   Where `<downloadUrl>` is from step 7. The script will:
   - Download the main zip from the MCP REST endpoint
   - Extract each inner zip (nodejs.zip, python.zip, etc.) to its corresponding folder
   - Each extracted template will include:
     - `README.md` - Challenge description
     - `metadata.json` - Contains variationId, mainFilePath, activeFilePath
     - `preloadedFiles.json` + `preloadedFiles/` - Starter code configuration and files
     - `solutionFiles.json` + `solutionFiles/` - Solution configuration and files
     - `initialTests.json` + `initialTests/` - Initial tests configuration and files
     - `allTests.json` + `allTests/` - All tests configuration and files
     - _Write-the-tests challenges only:_ `mutants.json` + `mutants/` - the mutant container (one folder per mutant plus `mutants/mutants.json` with the labels). The script prints `🧪 <template> is a write-tests variation` for these, and `initialTests.json` is empty with no `initialTests/` folder. Keep editing them as write-the-tests variations (see "Write-the-Tests Challenges").

9. **Create details.json for Each Template**: After extraction, create a `details.json` file in each template folder:
   - Read the `README.md` content from the extracted files
   - Get the challenge title from the `get_challenge` response
   - Create `details.json`:
     ```json
     {
       "title": "Challenge Title from get_challenge response",
       "description": "Content from README.md"
     }
     ```

10. **Generate Exported Content**: For each template variation, run the `createExportContent.js` script to regenerate the `exportedContent.zip`:

    ```bash
    node createExportContent.js challenges/[slug]/templates/[template-name]
    ```

**Important Notes:**

- The downloaded zip structure matches the backend export format
- Each inner zip contains a complete variation with all necessary files
- The `metadata.json` already contains the correct `variationId` from the live platform
- Template folder names come directly from the inner zip filenames
- File paths and structures are preserved from the live platform

**Example Workflow:**

- Instruction: "Get the live challenge with id 62a9aa5e87d07e7b5c63e69f"
- Call `get_challenge` with `challengeId: "62a9aa5e87d07e7b5c63e69f"`
- Extract slug: `"fizz-buzz"`
- Check if `challenges/fizz-buzz/` exists
- If not, create folder structure
- Save challengeCreate.json with challenge metadata
- Call `prepare_challenge_download` with `challengeId: "62a9aa5e87d07e7b5c63e69f"` to get `{ downloadId, downloadUrl }`
- Download and extract using script:
  ```bash
  node downloadChallengeFiles.js <downloadUrl> challenges/fizz-buzz/templates
  ```
- Create details.json for each extracted template
- Generate `exportedContent.zip` for each template:
  ```bash
  node createExportContent.js challenges/fizz-buzz/templates/nodejs-jest
  node createExportContent.js challenges/fizz-buzz/templates/python
  # ... for each template
  ```
- Display challenge edit link: Call `get_challenge_edit_url` with `challengeId` and the `defaultVariation._id` from `challengeCreate.json` as `variationId`. Display the returned `editUrl` to the user with a message like: "You can access the challenge by following this link: <editUrl>"

## Update Challenge Info Workflow with MCP Commands

When instructed to update a challenge info for a specific challenge id (e.g., "update challenge x info with next fields...", "help me set a default difficulty for challenge x...", "set title, estimate and defaultDifficulty fields for challenge x"), follow this workflow:

1. **Navigate to Challenge Folder**: Go to the challenge folder (`challenges/[challenge-name]/`)

2. **Check if Challenge Was Created**: Check if `challengeCreate.json` file exists in the challenge folder:
   - **If the file does not exist**: Return a message "Challenge was not created" and stop the workflow
   - **If the file exists**: Continue to step 3

3. **Check what fields the user wants to update**: Check the requested updated fields that user wants to update for specific challenge

With `update_challenge_info` we can update the next fields: title, estimate, defaultDifficulty (for the description, tags or visibility use `update_challenge_metadata` — see the next section):

- `title`: The challenge title (from `details.json`)
- `estimate`: Integer number representing minutes that would take a person to solve the challenge
- `defaultDifficulty`: Integer (1, 2, or 3) representing the difficulty level

After thinking of fields requested by user and having them we can go to step 4

4. **Call update_challenge_info**: Use the MCP command `update_challenge_info` with:

- `variationId`: The `defaultVariation._id` from `challengeCreate.json`
- `challengeId`: The `_id` from `challengeCreate.json`
- `info`: An object containing the fields that should be updated (e.g. title, estimate, defaultDifficulty based on what user asked)

5. **Printing response message**: Print what the response returned:

If the response is an object containing challenge info then print a message and let user know that challenge was successfully updated. Call the MCP command `get_challenge_edit_url` with the `challengeId` and `variationId` (the `defaultVariation._id` from `challengeCreate.json`) to get the edit link, and display it to the user with a message like: "You can access the challenge by following this link: <editUrl>". Otherwise print the error.

## Update Challenge Metadata and Status with MCP Commands

- **`update_challenge_metadata`** — edit a challenge's `title` (3–50 chars), `description` (markdown, stored per variation), `estimate` (minutes), `tags` (tag **names** from `get_all_tags`; the list is **replaced**), `defaultDifficulty` (1–3) and `visibility` (`Community` / `Private`). Send `challengeId` and only the fields to change; `variationId` is optional (defaults to the default variation, which matters for `description`). Use real line breaks in the description, never literal `\n` sequences. Keep `details.json` / `description.md` in sync after the call.
- **`update_challenge_status`** — move a challenge between `draft`, `pending` and `retired` (`approved` is super admin only). Run the author solution tests (`run_all_tests`) first and only set `pending` once they pass — courses and contests only pick `pending` / `approved` challenges.
- **`get_challenge_edit_data`** — read the editor payload of one variation (files, tests, solution) when you need the live state rather than the local folder.

Both edit tools require you to be the challenge author (or to manage the organization that owns it). Show the edit link from `get_challenge_edit_url` afterwards.

## Manage Dependencies Workflow with MCP Commands

When instructed to add, update, or remove a dependency (package/library) on a challenge or project (e.g., "add lodash to challenge x", "bump react to 18.3.1 on my project", "remove axios from challenge y"), follow this workflow:

1. **Check template support**: Dependencies only work on templates with `enableDependencies: true` — check the template in `templatesConfiguration.json` / via `get_templates`. If the template does not support dependencies, tell the user and stop. Backend (nestjs/fastify/hono) and database (pglite/sqlite) template dependencies are baked into the Docker images and cannot be managed this way.

2. **Resolve the target ids**:
   - Challenge: `challengeId` = the `_id` and `variationId` = the variation `_id` from `challengeCreate.json` (or from `get_my_challenges` for live challenges). If `variationId` is omitted, the default variation is used — but each variation has its OWN dependency list, so pass it explicitly when the user targets a specific variation.
   - Project: `projectId` from `projectCreate.json` (or `get_my_projects`).

3. **Call the MCP command** — one package per call:
   - Challenge: `update_challenge_dependencies` with `challengeId`, `variationId` (optional), `action`, `name`, `version` (optional)
   - Project: `update_project_dependencies` with `projectId`, `action`, `name`, `version` (optional)

   Parameters:
   - `action`: `"add"`, `"update"` (change the version of an existing entry), or `"remove"`
   - `name`: the package name in the template's registry (npm, PyPI, Packagist, RubyGems, NuGet, Maven, crates.io, Conan — depends on the template language)
   - `version`: exact version for add/update; **omit it to use the latest published version**. The name and version are validated against the registry — the call fails with a clear error for unknown packages/versions.

4. **Printing response message**: On success the response contains `message`, `updated.dependencies` (the full new list `{ name, selectedVersion }[]`), and `installation.status` — the REAL install outcome, because the command waits for the installation (up to ~90s):
   - `installed` — the package is ready; tell the user.
   - `install_failed` — the install error is included; relay it. The dependency list stays saved — offer to `remove` the package if the user prefers.
   - `installing` — the install exceeded the wait window and continues in the background; the editor notifies the author of the final result.
   - `no_install` — saved, but no server-side installation applies to this change.

   On error, print the error (e.g. unsupported template, unknown package, version not found).

5. **Sync the LOCAL manifest** (edge case): hand-editing local manifests is NOT how live dependencies are managed — the MCP command above is. BUT if the local template/project folder contains a manifest file that gets zipped and uploaded (e.g. `package.json` on browser/full-stack templates), update it to match the new dependency list after a successful call — otherwise the next file upload ships a stale manifest and drifts from the platform's dependency list.

## Get info about existing templates from live

**Template IDs and selectedLanguage**: For template `_id` and `selectedLanguage` (e.g. when creating challenges or adding variations), **read from `templatesConfiguration.json`**. That file is populated at session start by calling `get_templates` and saving the result in the format described in "Session start (mandatory first step)".

When the user explicitly asks for live template info (e.g. "Get all live templates from database", "What are the existing live templates?", "Give me info regarding live template NodeJS"):

### Usage

1. **Call `get_templates`**: Use the MCP command `get_templates` with optional filtering (and at session start, use the response to build and save `templatesConfiguration.json` as described in "Session start (mandatory first step)").

   **Get all templates:**

   ```json
   {}
   ```

   **Filter by name (partial match):**

   ```json
   { "name": "python" }
   ```

### Parameters

| Parameter | Type   | Required | Description                                               |
| --------- | ------ | -------- | --------------------------------------------------------- |
| `name`    | string | No       | Filter templates by name (case-insensitive partial match) |

### Response

Returns an array of slim template objects. Print the response as a table with information including:

| Column               | Description                                                                  |
| -------------------- | ---------------------------------------------------------------------------- |
| `_id`                | Template unique identifier (used when creating challenges)                   |
| `key`                | Template key identifier (e.g. `nodejs_jest`, `python`)                       |
| `name`               | Template display name (e.g. `NodeJS`, `Python`)                              |
| `language`           | Language ID associated with the template (used as `selectedLanguage`)        |
| `environment`        | Template environment type (e.g. `terminal`, `browser`)                       |
| `enableDependencies` | Whether the template supports custom dependencies                            |
| `enableRunCode`      | Whether the template supports running code via the Run button                |
| `deprecated`         | Whether the template is deprecated and should not be used for new challenges |

### Examples

**Example 1: Get all templates**

- User: "What live templates are available?"
- Action: Call `get_templates` with `{}`
- Display: Table of all templates with their IDs, keys, names, language IDs, environment, and feature flags

**Example 2: Search for specific template**

- User: "Give me info about Python live template"
- Action: Call `get_templates` with `{ "name": "python" }`
- Display: Table showing Python template details

**Example 3: Find templates for web development**

- User: "What live templates exist for React?"
- Action: Call `get_templates` with `{ "name": "react" }`
- Display: Table showing React-related templates

**When you need template \_id or selectedLanguage for an operation**: Read from `templatesConfiguration.json` (keyed by template key, e.g. `nodejs-jest`, `python`). Do not call `get_templates` again for that; use the cached file.

## Get info about existing languages from live

When instructed to get info regarding existing languages from live, e.g. "Get all languages from database", "What are the existing languages?", "Give me info regarding language Python".

### Usage

1. **Call `get_languages`**: Use the MCP command `get_languages`:

   **Get all languages:**

   ```json
   {}
   ```

### Parameters

No parameters required.

### Response

Returns an array of language objects. Print the response as a table with information including:

| Column | Description                                                        |
| ------ | ------------------------------------------------------------------ |
| `_id`  | Language unique identifier (used when filtering challenges)        |
| `name` | Language display name (e.g., "Python", "JavaScript", "TypeScript") |
| `key`  | Language key identifier                                            |

### Examples

**Example 1: Get all languages**

- User: "What languages are available?"
- Action: Call `get_languages` with `{}`
- Display: Table of all languages with their IDs, names, and keys

**Example 2: Find specific language**

- User: "What is the Python language ID?"
- Action: Call `get_languages` with `{}`, then filter the results for Python
- Display: Table showing Python language details including its ID

### Notes

- The `_id` field from the response can be used when filtering challenges by language
- Language names can be used directly in `get_challenges` - they will be automatically mapped to IDs

## Get info about existing challenges from live

When instructed to get info regarding existing challenges from live, e.g. "Get all live challenges from database", "What challenges exist?", "Show me challenges by author X", "Find Python challenges".

### Usage

1. **Call `get_challenges`**: Use the MCP command `get_challenges` with optional filtering:

   **Get all challenges (paginated):**

   ```json
   {}
   ```

   **Filter by search term:**

   ```json
   { "search": "binary tree" }
   ```

   **Filter by multiple criteria:**

   ```json
   { "tags": ["algorithms"], "difficulty": 2, "language": "Python" }
   ```

### Parameters

| Parameter    | Type             | Required | Description                                                                                                                                          |
| ------------ | ---------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page`       | number           | No       | Page number (default: 1)                                                                                                                             |
| `limit`      | number           | No       | Items per page (default: 20)                                                                                                                         |
| `search`     | string           | No       | Search term to filter challenges by title/description                                                                                                |
| `tags`       | array of strings | No       | Filter by tag names (automatically mapped to tag objects)                                                                                            |
| `difficulty` | number           | No       | Filter by difficulty level (0-3)                                                                                                                     |
| `language`   | string or array  | No       | Filter by programming language name(s) - **must have the first letter capitalized** (e.g., `"Python"`, `"Javascript"`, `  ["Python", "Javascript"]`) |
| `template`   | string or array  | No       | Filter by template name(s) (e.g., `"Python"` or `["Python", "NodeJS"]`)                                                                              |
| `author`     | string           | No       | Filter by author username                                                                                                                            |
| `status`     | string           | No       | Filter by challenge status                                                                                                                           |

### Response

Returns a paginated response with challenge objects. Print the response as a table with information including:

| Column                | Description                               |
| --------------------- | ----------------------------------------- |
| `_id`                 | Challenge unique identifier               |
| `title`               | Challenge title                           |
| `slug`                | URL-friendly identifier                   |
| `difficulty`          | Difficulty level (0-3)                    |
| `estimate`            | Estimated time to complete (in minutes)   |
| `author`              | Author information                        |
| `tags`                | Array of associated tags                  |
| `status`              | Challenge status (draft, published, etc.) |
| `challengeVariations` | Available template/language variations    |

### Examples

**Example 1: Get all challenges**

- User: "What live challenges are available?"
- Action: Call `get_challenges` with `{}`
- Display: Table of challenges with their IDs, titles, difficulty, and tags

**Example 2: Search for specific challenges**

- User: "Find challenges about sorting algorithms"
- Action: Call `get_challenges` with `{ "search": "sorting" }`
- Display: Table showing matching challenges

**Example 3: Filter by difficulty**

- User: "Show me easy challenges"
- Action: Call `get_challenges` with `{ "difficulty": 1 }`
- Display: Table showing easy difficulty challenges

**Example 4: Filter by language**

- User: "What Python challenges exist?"
- Action: Call `get_challenges` with `{ "language": "Python" }`
- Display: Table showing Python challenges

**Example 5: Filter by author**

- User: "Show challenges created by johnsmith"
- Action: Call `get_challenges` with `{ "author": "johnsmith" }`
- Display: Table showing challenges by that author

**Example 6: Paginated results**

- User: "Show me page 2 of challenges with 10 per page"
- Action: Call `get_challenges` with `{ "page": 2, "limit": 10 }`
- Display: Table showing the second page of results

**Example 7: Combined filters**

- User: "Find medium difficulty algorithm challenges in JavaScript"
- Action: Call `get_challenges` with `{ "tags": ["algorithms"], "difficulty": 2, "language": "Javascript" }`
- Display: Table showing matching challenges

---

# Part 2 — Contests

A **contest** is a timed competition assembled from **existing** challenges. You do not author challenge files here — you reference challenges that already exist on the platform by their `_id` and arrange them with per-challenge time limits. The final create is a single MCP call: `create_contest` — but like courses, **building a contest is a conversation**. Mirror the platform's flow: ask how many challenges per contest and how many contest options ("suggestions") to propose, search the catalog, present the suggestions, let the user pick one, then create it. Never invent challenges or dates silently.

## Contest folder structure

```
contests/[contest-slug]/
├── contest.json          # The create payload you author (see format below)
└── contestCreate.json    # Platform response after creation ({ _id, name, ... })
```

A reference descriptor lives at `contests/contest-example/contest.json`.

## contest.json format

```json
{
  "name": "Weekend Algorithms Sprint",
  "description": "Two classic loop drills and one parsing puzzle — a relaxed Saturday warm-up for JavaScript beginners.",
  "invitationDescription": "Loosen up your loops! Join a friendly 1-hour sprint of bite-sized JavaScript drills — no pressure, all practice.",
  "finalDescription": "Nicely done! You worked through parity checks, FizzBuzz, and a parsing puzzle. Hope your loops feel sharper — see you at the next sprint!",
  "visibility": "Community",
  "startDate": "2026-07-04T18:00:00.000Z",
  "endDate": "2026-07-04T19:00:00.000Z",
  "aiEnabled": false,
  "aiMaxPromptsPerChallenge": 5,
  "challenges": [
    { "challenge": "<challengeId>", "duration": 20, "description": "Warm-up: parity checks build loop intuition." },
    { "challenge": "<challengeId>", "duration": 30, "description": "Core round: FizzBuzz, the classic loop+conditional drill." }
  ]
}
```

- `name`, `description`, `startDate`, `endDate` are **required**. Dates are ISO 8601 strings; use real future dates (do not invent past dates). If you omit the dates, the platform defaults to starting ~7 days out and ending ~14 days out.
- `visibility`: `Public`, `Private`, or `Community` (case-insensitive; defaults to `Community`).
- **`invitationDescription`** and **`finalDescription`** — you **author these yourself** (see the content rules in Step 3). They must be **distinct** from `description` and from each other; don't let them default to a copy of `description`.
- `aiEnabled` (default `false`) + `aiMaxPromptsPerChallenge` (default `5`) — the in-contest AI assistant. Ask the user (Step 1); only include `aiMaxPromptsPerChallenge` meaningfully when `aiEnabled` is `true`.
- `challenges[]`: each entry needs a real challenge `_id` (`challenge`), a `duration` in minutes, and a per-challenge `description` (why it fits the theme).
- **Handled automatically by `create_contest` — do NOT put these in `contest.json`:** the URL `slug` (derived from `name`, made unique), contest `difficulty` (averaged from the challenges), `status` (`draft`), and the **poster + cover images** (generated best-effort).

## Interactive contest creation flow

This mirrors the DojoCode in-app contest flow (which uses a config form + a suggestions panel). You have no UI, so you **ask in plain text** and **present suggestions as text**. Contests are **organization-scoped** — first make the right workspace active (`get_my_organizations` → `select_organization`; see *Organization workspace* under Session start), or `create_contest` will fail with *"Select an organization workspace"*. The same **Tool rules** as Part 3 apply (call `get_templates`/`get_languages`/`get_all_tags` once; Capitalized language/template names; `get_challenges` must pass `status: "pending,approved"` and returns slim objects; `search` matches title only — prefer `tags`/`difficulty`/`language`).

### STEP 1 — Gather requirements (ask, don't assume)

Before searching, make sure you know:

- **Topic / theme** of the contest (e.g. "arrays", "holiday-themed JavaScript").
- **Language / template** and **difficulty** (1–3).
- **Challenges per contest** and **how many suggestions** (contest options) to generate.
- **Visibility** (`Public` / `Private` / `Community`) and the **schedule** (start/end date, or a duration like "2 hours this weekend").
- **AI assistant**: should the in-contest AI assistant be **enabled** for participants, and if so, **how many prompts per challenge** (default 5)?

If the user already gave the **challenges-per-contest** and **suggestion count** (e.g. "make 3 contest ideas with 4 challenges each"), skip those questions and go to Step 2. Ask only for what's missing, in ONE concise numbered message, then wait.

### STEP 2 — Discover (search before proposing)

1. Call `get_templates`, `get_languages`, `get_all_tags` (once).
2. Pick up to ~5 existing tags matching the theme.
3. Call `get_challenges` with `status: "pending,approved"` + the chosen tags + `difficulty` + capitalized `language`/`template`. Page through if you need more. Collect a pool at least as large as `challenges-per-contest`.
4. If too few, broaden **one** filter and say so.

### STEP 3 — Propose suggestions (let the user pick)

Generate the requested number of **contest suggestions** and present them as text. Follow the same content rules the DojoCode in-app generator uses. For **each** suggestion:

- A short, catchy **title** (the platform style is ~two words, e.g. "Array Arena").
- A **description** with the theme woven in (1–2 sentences).
- An **invitationDescription** — a short, engaging invite (1–2 sentences) that makes someone want to join. **Distinct from the description**, not a copy of it.
- A **finalDescription** — a 2–3 sentence summary shown on the results page after the contest ends: congratulate participants and recap what the contest covered. **Distinct** from both other fields.
- Exactly **challenges-per-contest** challenges, listed by **title + `_id`**, ordered easy → hard, each with a one-line **per-challenge context** ("why it fits the theme") and a suggested **duration** (minutes).

Rules: use **only** real `_id`s from Step 2; **never repeat the same `_id` within one suggestion**; different suggestions **may** reuse challenges but should have distinct themes/titles. If the pool is smaller than the requested challenges-per-contest, cap to what's available and tell the user. Ask the user to pick a suggestion (or adjust). Do not create anything yet.

### STEP 4 — Create the chosen contest

Once the user picks a suggestion:

1. Navigate to `contests/[contest-slug]/`. If `contestCreate.json` already exists, stop unless recreating.
2. Author `contest.json` from the chosen suggestion: `name` = title, the distinct `description` / `invitationDescription` / `finalDescription`, `visibility`, `aiEnabled` (+ `aiMaxPromptsPerChallenge` if enabled), real future `startDate`/`endDate` (derive from the schedule the user gave), and `challenges[]` as `{ challenge: <_id>, duration: <minutes>, description: <why-it-fits> }`. Pass `invitationDescription` and `finalDescription` explicitly — do not rely on defaults.
3. Call `create_contest` with the `contest.json` contents.
4. Save the response to `contestCreate.json` (keep at least `_id` and `name`).
5. Confirm with `get_contest` / `get_contests`, then report the contest name and its **edit link** (always built on `https://dojocode.io`, never the local API host):

   `https://dojocode.io/business/contest/edit/<contestId>`

   (Later: `get_contest_leaderboard` / `get_contest_analytics` for results.)

> Requires the `contest_author` access tier on the DojoCode account.

## Editing a contest (draft only)

Use `update_contest` to edit a contest you own **while its status is draft** — the platform rejects edits once it is published. Call `get_contest` first to read the current values, then send **only the fields you want to change**:

- Editable: `name`, `description`, `invitationDescription`, `finalDescription`, `visibility`, `startDate`, `endDate`, `aiEnabled`, `aiMaxPromptsPerChallenge`, `challenges` (replaces the list), and `status` (set `public` to publish).
- The `slug` is **immutable** — it can't be changed after creation.

Edit workflow: `get_contest` (confirm it's draft) → `update_contest` with the changed fields → keep `contest.json` in sync → report the edit link `https://dojocode.io/business/contest/edit/<contestId>`. To publish: `update_contest` with `status: "public"`.

> Requires the `contest_author` access tier (you must own the contest).

---

# Part 3 — Courses

> **Naming.** The platform renamed its content in 2026: what used to be called a "learning path" (lessons built from challenges) is now a **course**, and a **learning path** is now an ordered list of courses (Part 3B). The MCP tools follow the new names: `create_course` / `update_course` / `get_course*` for courses, `*_learning_path*` for learning paths. Older local folders under `learning-paths/` that hold a `nodes[]` payload are **courses** — treat them with this part.

A **course** is made of **chapters**, and each chapter is an ordered run of **lessons**, **quizzes** and **challenges** (like Mimo): the learner studies a lesson with the AI tutor, takes a short quiz on it, then practices with coding challenges. A lesson ("node") holds the theory; a quiz (3–5 auto-graded questions) can follow a lesson; challenges are **existing** DojoCode challenges (some required to complete the course, some bonus). The final create is a single MCP call: `create_course` — but **creating a good course is a conversation, not a one-shot generation**. Follow the interactive flow below: gather what the user wants (including how many chapters, lessons, quizzes and challenges), search the catalog for real challenges, propose a structure, let the user steer, then create. Never invent a course's structure or its challenges silently.

## Course folder structure

```
courses/[course-slug]/
├── course.json          # The create payload you author (see format below)
└── courseCreate.json    # Platform response after creation ({ _id, ... })
```

A reference descriptor lives at `courses/course-example/course.json`.

## course.json format

```json
{
  "title": "Arrays from Zero to Hero",
  "description": "From basic indexing to interview-grade array techniques.",
  "category": "<categoryId>",
  "visibility": "community",
  "status": "draft",
  "nodes": [
    {
      "chapter": "Working with Arrays",
      "conceptKey": "array-basics",
      "concepts": ["arrays", "indexing"],
      "title": "Array Basics",
      "description": "Reading, writing and iterating over arrays.",
      "theory": "## Arrays\n\nAn array stores elements contiguously, so indexing is O(1)...",
      "difficulty": 1,
      "quiz": {
        "title": "Array basics check",
        "questions": [
          {
            "type": "multiple_choice",
            "prompt": "What does this print?",
            "code": "nums = [4, 8, 15]\nprint(nums[1])",
            "language": "python",
            "template": "python",
            "options": [
              { "text": "8", "correct": true },
              { "text": "4", "correct": false },
              { "text": "15", "correct": false }
            ],
            "explanation": "Indexes start at 0, so nums[1] is the second element.",
            "variants": [
              {
                "template": "nodejs_jest",
                "prompt": "What does this print?",
                "code": "const nums = [4, 8, 15];\nconsole.log(nums[1]);",
                "language": "javascript",
                "options": [
                  { "text": "8", "correct": true },
                  { "text": "4", "correct": false },
                  { "text": "15", "correct": false }
                ],
                "explanation": "Indexes start at 0, so nums[1] is the second element."
              }
            ]
          },
          {
            "type": "true_false",
            "prompt": "Reading an element by its index takes the same time for any index.",
            "answer": true,
            "explanation": "Indexing is O(1): the position is computed directly."
          }
        ]
      },
      "challenges": ["<challengeId>"],
      "requiredChallenges": ["<challengeId>"],
      "lessonEstimate": 15
    }
  ]
}
```

In the chapter "Working with Arrays" this node becomes three items in order: the lesson, its quiz, then its challenge.

Top-level fields:
- `title` is **required** (3–120 chars). `description` is optional (≤ 500 chars).
- `slug`: optional (lowercase letters/digits and single dashes); generated from the title when omitted. It must not be used by another course **or a learning path** — a taken slug fails with a suggested free one.
- `category`: optional, the `_id` of a catalog category from `get_course_categories` (the Explore filter and the badge on the course card). Never invent or guess an id — an unknown one is rejected (422).
- `visibility`: `private` (default) or `community`.
- `status`: `draft` (default) or `published`.
- `nodes[]`: the lessons, in order. The course's `averageDifficulty` and `estimatedMinutes` are computed by the platform from the referenced challenges — do not send them.

Each node is **one lesson**, and inside its chapter it becomes, in order: the **lesson**, its **quiz** (when it has one), then its **challenges**.
- `chapter` (string, optional) — the title of the chapter the lesson goes in. **Consecutive** lessons with the same `chapter` share one chapter; a lesson without one gets a chapter of its own, titled like the lesson. Give neighbouring chapters different titles.
- `conceptKey` (string) and `concepts` (string[]) — the skill/concept the lesson teaches.
- `title`, `description`, `theory` (markdown, the lesson's learning content — the AI tutor teaches from it).
- `difficulty`: integer 1–3.
- `quiz` (object, optional) — the quiz that follows the lesson. A chapter with *N* quizzes puts them on *N* of its lessons, usually spread out with the last lesson always having one. Fields: `title` (≤ 120 chars; always give one — an empty title shows as "Quiz: <chapter>"), `quizXp` (optional, 0–500, default 25), `questions` (1–20; aim for **3–5**, mixing at least three types). Every question has `type`, `prompt` (≤ 1000 chars, markdown), optional `code` (≤ 5000 chars), `language` (highlight.js name: `python`, `javascript`…), `template` (platform template key the code targets: `python`, `react`, `vue`…), `explanation` (shown after answering, right or wrong) and the fields of its type:
  - `multiple_choice` → `options: [{ "text", "correct" }]` (2–6, at least one correct; several correct = multi-select).
  - `true_false` → `answer: true | false`.
  - `fill_blocks` → `code` with one `___` per gap, `blanks` (the right block of each gap, in order, same count as the `___`), `distractors` (≤ 8 wrong blocks).
  - `reorder` → `code` holds 2–12 non-empty lines in the **correct** order (the learner gets them shuffled).
  - `spot_error` → `code` holds 2–40 lines and `errorLineIndex` is the 0-based index of the broken line.
  The server grades every answer; the learner retries until right, and the score is the first-try answers. An invalid quiz rejects the whole create (400) with the lesson, the question and the reason; `add_quiz` / `update_quiz` reject an invalid quiz with 422.
  - **Per-track variants.** A course whose challenges come in several templates (say Python and Node) has **tracks**: each learner picks one template for the whole course and gets every challenge in it. A question written for one track reads wrong on another, so a question may carry `variants` (≤ 20): the same question re-written for one track, one object per `template` key (the exact key of a challenge template, unique per question — e.g. `python`, `nodejs_jest`, `vuets_jest`; `vue_jest` and `vuets_jest` are different tracks). A variant has the content fields of the question for the **same type** — `prompt`, `code`, `language`, `explanation` and the type's own fields (`options` / `answer` / `blanks` + `distractors` / `errorLineIndex`) — and cannot change the type; follow the type rules above for every variant too (an invalid variant rejects the quiz, naming the variant's template). The question itself is the **default**: learners on a track without a variant, and learners of a course with a single template, get it. Grading, progress and translations are per question, whatever variant a learner saw. Write variants only when the course really spans several templates and the question shows code or names a language; a concept question (`true_false`, "what is O(1)?") needs none. A variant for a template the course has no challenge on is stored but never shown until such a challenge is added.
  - **Lessons have no variants.** A lesson's `theory` is written once; the AI tutor teaches it in the learner's track (it knows their template and language) and adapts the examples itself. Per-track lesson variants are not supported yet — keep the theory's code examples in the course's main language, or language-neutral when the course spans several.
- `challenges`: array of real challenge `_id`s practiced after this lesson (may be empty).
- `requiredChallenges`: subset of `challenges` that gates course completion. If omitted **or empty**, **every** challenge in the node is treated as required (safe default) — there is no "all bonus" node; list at least one required challenge. Challenges in `challenges` but not in `requiredChallenges` are bonus (award XP, don't gate completion).
- `lessonEstimate`: minutes (optional, defaults to 15).
- `questions` is **deprecated**: still stored, but no longer shown or asked by the tutor (lessons check understanding with a quiz now) — don't send it.

## Interactive course creation flow

Creating a course is a **multi-turn conversation**. The platform's own AI uses on-screen forms for this; you have no forms, so you **ask the questions in plain text** instead. Work through the four steps in order. Do not skip ahead to authoring files or calling `create_course` until the user has approved a proposal (Step 3).

### Tool rules (read before searching)

- Call `get_templates`, `get_languages`, `get_all_tags` and `get_course_categories` **once** per conversation and reuse the results — never re-call them on later turns.
- **Template and language names are case-sensitive and Capitalized.** The `language` and `template` filters on `get_challenges` expect the exact capitalized name — `"Python"`, `"JavaScript"`, `"React"` — **not** `"python"`/`"javascript"`. A lowercase value silently returns zero results. **Always resolve the exact spelling from `get_languages` (for languages) and `get_templates` (for templates) before filtering — never guess the casing.**
- Difficulty is **1–3** (1 = beginner, 2 = intermediate, 3 = advanced). Never pass `0`.
- **Every** `get_challenges` call must include `status: "pending,approved"`. Draft challenges are broken and must never be added to a course.
- `create_challenge` rejects a tag that does not exist on the platform (by `_id` or name) and lists the valid ones — pick tags only from `get_all_tags`.
- `get_challenges` and `get_my_challenges` return **slim** challenge objects (`_id`, `title`, `slug`, `difficulty`, `estimate`, `tags`, variations) plus `page`/`limit`. The variations are the bulk of it — a page of 30–40 challenges can run past 100k characters — so pass **`compact: true`** whenever you only need ids and titles (picking challenges for a course, contest or assignment): each challenge is then just `_id`, `title`, `slug`, `status`, `difficulty` and `templates` (the template keys of its variations, e.g. `["python", "c"]`), 20–30x smaller. Narrow with `tags` / `difficulty` / `language` and pass `limit` (e.g. `20`) — request the next `page` if you need more rather than asking for a huge page. The `search` field matches the **title only**, so a topic like "arrays" may not appear in titles (Python uses "list"); prefer `tags` + `difficulty` + `language` over `search` for topic discovery.
- Only ever reference DojoCode challenges. Never invent challenge IDs — the platform silently drops invalid ones, leaving lessons emptier than intended.

### STEP 1 — Gather requirements (ask, don't assume)

When the user asks to create a course, before authoring anything make sure you know:

- **Topic / skill focus** (e.g. "arrays", "async JavaScript", "SQL joins").
- **Target language(s) / framework(s) / template(s)** the challenges should use. Several templates make a course with **tracks** (each learner picks one): then plan the quiz code questions with a variant per track (see `variants` above).
- **Difficulty range / audience level** (beginner → advanced).
- **The structure** — four numbers:
  - how many **chapters** (1–6),
  - how many **lessons per chapter** (1–4; at most 12 lessons in total),
  - how many **quizzes per chapter** (0 = none, at most one per lesson),
  - how many **challenges per chapter** (0 = a course without challenges, up to 8); each one goes after the lesson of its chapter it practices.
- **Visibility** (`private` / `community`) and **status** (`draft` / `published`).
- **Source of challenges**: the user's own (`get_my_challenges`) or the whole catalog (`get_challenges`) — skip when they want no challenges.

If the user already stated some of these in their request, **do not re-ask them** — only ask for the missing essentials, in ONE concise numbered message, then wait for the reply. If they gave all four structure numbers (e.g. "3 chapters, 2 lessons each, one quiz per chapter, 3 challenges per chapter"), don't ask for them again; if they say "you decide", use 3 chapters × 2 lessons, 1 quiz per chapter, 3 challenges per chapter. Asking again for numbers the user already gave is a bug.

### STEP 2 — Discover (search before proposing)

Once requirements are known:

1. Call `get_templates`, `get_languages`, `get_all_tags` and `get_course_categories` (once — see Tool rules). Use `get_languages`/`get_templates` to get the exact **Capitalized** names you will pass as filters.
2. From the `get_all_tags` results, pick up to ~5 tags that best match the topic. Use only tags that **actually exist** in the results.
3. Find candidate challenges:
   - The user's own: `get_my_challenges`.
   - The catalog: `get_challenges` with `status: "pending,approved"` plus the chosen tags, `difficulty` (1–3), and the **capitalized** `language`/`template` filters (e.g. `language: "Python"`).
   - Optionally seed ideas with `get_suggested_challenges`.
4. Aim to collect enough candidates for `chapters × challenges-per-chapter`. If a search returns too few, broaden **one** filter (drop a tag, widen the difficulty range) and tell the user you did. With 0 challenges per chapter, skip the challenge search entirely.

### STEP 3 — Propose (let the user steer)

Present a concise outline the user can react to — do **not** write files yet:

- Proposed course **title** + one-line description.
- Proposed **category** — the best fit from `get_course_categories`, shown by name.
- The **chapters**, and in each chapter its items **in order**: every lesson (concept title, difficulty, estimate), the **quiz** after it when it has one (its question types, e.g. "4 questions: multiple choice, fill in the blocks, spot the error"), then the challenges that practice it (by **title + `_id`**, marked **required** vs **bonus**) — the chapter's challenges spread over its lessons, a lesson may have several or none.

Ask the user to confirm or adjust (swap a challenge, rename a node, change counts, reorder). Iterate until they approve. Only when they approve do you proceed to Step 4.

### STEP 4 — Create (only after approval)

1. Navigate to `courses/[course-slug]/`. If `courseCreate.json` already exists, stop unless the user asks to recreate.
2. Author `courses/[course-slug]/course.json` from the approved outline:
   - Order nodes easiest → hardest. **Node titles name a transferable concept** ("Array Transformation Techniques"), not a specific challenge ("Reverse a String").
   - Give every node its `chapter` title (consecutive nodes of one chapter share the exact same string).
   - Use only the real challenge `_id`s resolved in Step 2.
   - Set `category` to the `_id` of the approved category (from `get_course_categories`).
   - Each node with challenges declares a **non-empty `requiredChallenges`** subset of its `challenges` (the rest are bonus); a node without challenges has empty lists.
   - Write `theory` as rich markdown (a code example + a short "key takeaways" list). Do not write reflection `questions`.
   - Put a `quiz` on the approved lessons: 3–5 questions that check the **concept** (not trivia about a challenge), mixing at least three types, every snippet in the course's language with its `language` and `template` set, every question with a one-sentence `explanation`. Check each one against the type rules above (`___` count = `blanks` count, `reorder` lines in the right order, `errorLineIndex` in range) — one invalid question rejects the whole create.
   - When the course's challenges span **several templates**, give every question that shows code a `variants` entry for each other track (its `template` = the challenge template key, the snippet rewritten in that language, same type and same number of options / blanks / lines), and leave the default question in the course's main template. Concept questions without code stay single.
3. Call `create_course` with the `course.json` contents. (You are auto-enrolled as a learner of your own course — no extra step.)
4. Save the response to `courses/[course-slug]/courseCreate.json` (keep at least `_id`, `slug` and `title`).
5. Confirm with `get_course` (`compact: true` — ids, titles and the items of each chapter, no lesson text), then report the course and its **edit link** (always built on `https://dojocode.io`, never the local API host):

   `https://dojocode.io/courses/edit/<courseId>`

   You can also use `open_course` to surface it in the UI.

> Requires the `challenge_author` access tier (any authenticated DojoCode user with author access). In an organization workspace the course belongs to the organization: its owners and admins see and manage it.

## Editing a course (draft only)

A course can be edited with `update_course` **only while its `status` is `draft`**. Once published, the platform rejects content edits (chapters, lessons, quizzes, challenges, their order) — only metadata can change after that (flipping it back to draft is not possible; you can still publish a draft by setting `status: "published"`). Always call `get_course` first to read the current chapters, their items and the ids before editing.

**Reading a course.** `get_course` always returns the stored **English source** — never a translation — so the titles you read are the ones you edit (a renamed chapter shows its new title right away). Pass **`compact: true`** before editing: you get the course (`_id`, `slug`, `title`, `status`, `visibility`, `category`, `url`, `editUrl`) and its `chapters[]`, each with `_id`, `title` and `items[]` in order — every item has its own `_id` (the chapter item id), a `kind` and the thing it points at: `lesson: { _id, title }`, `quiz: { _id, title, questionCount }` or `challenge: { _id, title, slug, status }` + `required`. No lesson text, no challenge variations — a few KB even for a large course. Without `compact` you also get `lessons[]` with their full `theory` (tens of KB); use that only when you need the text of every lesson, otherwise read one lesson at a time with **`get_lesson`** (`courseId` + `lessonId` → `title`, `description`, `theory`, `conceptKey`, `concepts`, `difficulty`, `lessonEstimate`).

`update_course` takes a `courseId`, an `action`, and the fields that action needs:

| `action` | What it does | Required fields |
|----------|--------------|-----------------|
| `metadata` | Update course title / description / category / visibility / status | at least one of `title`, `description`, `category` (a category `_id`, or `null` to clear it), `visibility`, `status` |
| `add_chapter` | Add a chapter (at the end, or at `position`) | `chapterTitle` (+ optional `position`, 0-based index among the chapters) |
| `update_chapter` | Rename a chapter | `chapterId` + `chapterTitle` |
| `delete_chapter` | Remove an **empty** chapter | `chapterId` |
| `reorder_chapters` | Set the chapter order | `chapterIds` (every chapter `_id`, in the new order) |
| `add_lesson` | Add a new lesson (node) to a chapter | `lesson` (a node object; `lesson.title` required; `lesson.chapter` = the `_id` of the chapter it goes in, the last chapter when omitted) + optional `position` |
| `update_lesson` | Partial update of a lesson's fields — what you leave out keeps its stored value | `lessonId` + `lesson` (any of `title`, `description`, `theory`, `conceptKey`, `concepts`, `difficulty`, `lessonEstimate`) |
| `delete_lesson` | Remove a lesson | `lessonId` |
| `reorder_lessons` | Set lesson order (quizzes and challenges keep their places between the lessons) | `lessonIds` (every lesson `_id`, in the new order) |
| `add_quiz` | Add a quiz to a chapter | `chapterId` + `quiz` (same shape as a node's `quiz`) + optional `position` |
| `update_quiz` | Replace a quiz's title, XP and questions (send the **full** `questions` list, each with its full `variants` — a question sent without `variants` loses them) | `quizId` + `quiz` |
| `delete_quiz` | Remove a quiz (and its chapter item) | `quizId` |
| `add_challenge` | Add a challenge to a chapter | `chapterId` + `challengeId` (+ `required`, default `true`) + optional `position` |
| `remove_challenge` | Remove a challenge item from a chapter | `chapterId` + `itemId` (the item `_id` from `get_course`'s `chapters[].items`) |
| `move_item` | Move any chapter item (lesson, quiz or challenge) to a position, in the same or another chapter | `chapterId` + `itemId` + `position` (+ `toChapterId` to move it into another chapter) |

`position` is a **0-based index among the items of the chapter** (for `add_chapter`, among the chapters); omitted means "at the end". So to build a chapter in the lesson → quiz → challenge order, add them in that order with no `position`, or place one afterwards with `move_item` — there is no need to remove items and re-add them. The `lesson` object uses the same node fields as creation (`conceptKey`, `concepts`, `title`, `description`, `theory`, `difficulty`, `lessonEstimate`); a lesson's quiz and challenges are separate chapter items, edited with the quiz and challenge actions. Note that on `add_lesson` the `chapter` is a chapter **`_id`** (from `get_course`), not a title, and that `chapterTitle` (not `title`, which is the course title for `metadata`) names a chapter. Edit workflow:

1. `get_course` with `compact: true` → confirm `status: "draft"` and note each chapter's `_id`, its `items` (lessons, quizzes, challenges, in order, each with its item `_id`) and the lesson / quiz / challenge ids inside them. If it is published, tell the user it can't be edited and stop (offer to clone into a new draft instead).
2. Make the change with `update_course` (one `action` per call; resolve any new challenge `_id`s via `get_challenges`/`get_my_challenges` with `compact: true` first, same Tool rules as above).
3. Re-read with `get_course` (`compact: true`) to confirm, update `courses/<slug>/course.json` so the local descriptor stays in sync (use `get_lesson` when the descriptor needs a lesson's text), and report the **edit link** `https://dojocode.io/courses/edit/<courseId>`.
4. To publish when the user is happy: `update_course` with `action: "metadata"`, `status: "published"`.

> Requires the `challenge_author` access tier (you must own the course, or manage the organization that owns it).

---

# Part 3B — Learning Paths

A **learning path** is an **ordered list of existing courses** that a learner takes one after the other (e.g. "Web Development Foundations" = HTML & CSS → JavaScript Basics → DOM & Events). It holds no lessons of its own: progress, "Continue" and completion all come from its courses. Build the courses first (Part 3), then string them together here.

Who can create one: **super admins** (official learning paths, shown to everyone) and the **owners / admins of an organization** (the organization's own learning paths — visible to its members, assignable to its classes, never official). Select the organization first (`get_my_organizations` → `select_organization`); the learning path is stamped with the **active** organization, and the call fails with *"Select an organization you own or administer"* otherwise.

## Learning path folder structure

```
learning-paths/[learning-path-slug]/
├── learningPath.json          # The create payload you author (see format below)
└── learningPathCreate.json    # Platform response after creation ({ _id, slug, ... })
```

A reference descriptor lives at `learning-paths/learning-path-example/learningPath.json`.

## learningPath.json format

```json
{
  "title": "Web Development Foundations",
  "description": "Go from your first HTML page to an interactive front end.",
  "levels": ["beginner", "intermediate"],
  "icon": "globe",
  "status": "draft",
  "courses": ["<courseId>", "<courseId>", "<courseId>"]
}
```

- `title` is **required** (3–120 chars); `description` optional (≤ 2000 chars).
- `courses` (**required**): course `_id`s in the order learners take them, each **once**. Allowed courses: your organization's own (`get_my_courses`), and official or community courses once **published** (`get_courses`). Another organization's private course is rejected (422).
- `levels`: any of `beginner` / `intermediate` / `advanced` — the card shows the first and the last ("Beginner–Intermediate").
- `icon`: one of `terminal`, `desktop`, `sliders`, `shield`, `code`, `globe` (default `code`).
- `status`: `draft` (default) or `published`. **Publishing needs at least one course and every course published.**
- `slug`: optional — generated from the title. It must not be used by another learning path **or a course**.
- `order` and `isOfficial`: super admins only (Explore order, official flag); ignored for everyone else. `get_learning_paths` / `get_learning_path` return the current `order` of each path — the Explore page sorts the official ones by it, ascending — so read it before choosing a new value.

## Interactive learning path creation flow

### STEP 1 — Gather requirements

Make sure you know the **goal** (what the learner can do at the end), the **audience level(s)**, and whether the user has **specific courses** in mind. Ask only for what is missing, in one message.

### STEP 2 — Find the courses

- Organization workspace active (see above), then list candidates: `get_my_courses` (the organization's courses, drafts included) and `get_courses` (published community/official courses; filter with `search`, `templates`, `languages`, `category`) — pass **`compact: true`** to both (ids, titles, status, difficulty, minutes, lesson count, author and template keys only; the default cards carry full template objects and the author's avatar). Use `get_course` (`compact: true`) to read one in detail.
- Pick **3–6** courses that build on each other, fundamentals first. If a needed course does not exist, say so and offer to create it first (Part 3) — never pad the path with unrelated courses.
- Check existing paths with `get_learning_paths` / `get_my_learning_paths` so you don't create a duplicate.

### STEP 3 — Propose

Show the title, one-line description, levels, icon, and the **numbered course list** (title + `_id` + status). Flag any **draft** course: the path can be created as a draft now but cannot be published until those courses are. Iterate until the user approves.

### STEP 4 — Create

1. Navigate to `learning-paths/[learning-path-slug]/`. If `learningPathCreate.json` already exists, stop unless the user asks to recreate.
2. Author `learningPath.json` from the approved proposal (`status: "draft"` unless the user asked to publish and every course is published).
3. Call `create_learning_path` with its contents.
4. Save the response to `learningPathCreate.json` (keep at least `_id`, `slug`, `title`).
5. Confirm with `get_learning_path` (it returns the courses in order and `canEdit`), then report the **page** `https://dojocode.io/learning-paths/<slug>` and that it is managed at `https://dojocode.io/manage-learning-paths`.

## Editing, publishing, deleting, assigning

- `update_learning_path` — `learningPathId` + only the fields to change. **`courses` replaces the whole list**: send every course `_id` in the new order (read the current list with `get_learning_path` first). Publish with `status: "published"`. The slug never changes. Allowed while published too (unlike courses).
- `delete_learning_path` — removes the path only; its courses, the assignments made from it and everyone's progress stay. Confirm with the user first.
- `assign_learning_path` — hands a **published** learning path to a class: one ordinary assignment per course, in order (see Part 5).
- You can edit only your organization's learning paths (super admins: every one); someone else's fails with 403.

> Requires the `business` access tier **and** the owner/admin role in the active organization (or super admin).

---

# Part 4 — Projects

A **project** is a free-form, runnable sandbox (no tests, no solution, no variations) built from a template. Authoring a project works **like a challenge**: you keep the real source files on disk, package them into a zip, and upload them — except a project has only a handful of metadata fields (`title`, `description`, `tags`, `template`) and a single flat file tree.

> **Why not inline files?** `create_project` can take an inline `files` tree and `dependencies`, but every byte of an inline file passes through the AI context. Create the project with metadata only (it is seeded from the template's default files) and upload your files separately (zip → `prepare_project_upload` → `uploadProjectFiles.js`), exactly like challenge file upload. Inline `files` is fine only for a couple of tiny files.

## Project sample / folder structure

A project is a folder of **raw, runnable files** (just like you'd scaffold locally) plus a small `project.json` metadata descriptor:

```
projects/[project-slug]/
├── project.json          # Metadata only (title, description, tags, template) — NOT a project file
├── README.md             # Part of the project
├── package.json
├── index.html
├── index.jsx
├── App.jsx
├── ...                   # any other source/config files (nested folders allowed)
├── exportedContent.zip   # Generated by createProjectContent.js (the runnable files, no project.json)
└── projectCreate.json    # Platform response after creation ({ _id, slug, ... })
```

Reference samples live under `projects/project-samples/` — one per template, mirroring `challenges/challenge-samples/`. Start from the closest sample (e.g. `projects/project-samples/reactjs-example-project`).

## project.json format (metadata only)

```json
{
  "title": "React Image Slider",
  "description": "A styled React + Vite image slider sandbox.",
  "template": "react_jest",
  "tags": ["react", "frontend"],
  "mainFilePath": "/index.jsx",
  "activeFilePath": "/App.jsx"
}
```

- `title` (≥ 3 chars) and `template` are **required**; `slug` is derived from the folder name. There are **no** variations, difficulty, tests, estimate, or visibility — projects are just `title` + `description` + `tags` + `template` + files.
- `template`: the **same template key challenges use** (e.g. `react_jest`, `vue_jest`, `svelte`, `vanillajs_jest`, `nodejs_jest`). Resolve the live template `_id` from `get_templates` / `templatesConfiguration.json` at create time — don't invent keys.
- `mainFilePath` / `activeFilePath` (optional): the entry file and the file to open first in the editor.
- Everything in the folder **except** `project.json`, `projectCreate.json`, `exportedContent.zip`, and `node_modules` becomes the project's file tree.

## Project creation workflow with MCP commands

1. Navigate to `projects/[project-slug]/`. If `projectCreate.json` already exists, stop unless the user asks to recreate. (To scaffold a new project, copy the closest `projects/project-samples/*` folder and edit the files.)
2. Resolve the template `_id` from `get_templates` (or `templatesConfiguration.json`) for the `template` key in `project.json`.
3. Call `create_project` with `{ title, slug, template: <_id>, description, tags }` (from `project.json`; `slug` = folder name). Save the response to `projectCreate.json` (keep `_id` and `slug`).
4. Package the files: `node createProjectContent.js projects/[project-slug]` → writes `exportedContent.zip` (everything except `project.json` & friends).
5. Call `prepare_project_upload` → get `uploadUrl`.
6. Upload: `node uploadProjectFiles.js <uploadUrl> <projectId> projects/[project-slug]/exportedContent.zip`. The server unzips it into the project's file tree (replacing the template defaults).
7. Confirm with `get_my_projects` / `get_projects`, surface it with `open_edit_project`, and report the **edit link** (always on `https://dojocode.io`):

   `https://dojocode.io/project/edit/<projectId>`

## Updating / downloading a project's files

- **Update files:** re-package (`createProjectContent.js`) and re-run `prepare_project_upload` → `uploadProjectFiles.js`. A fresh upload replaces the project's file tree.
- **Update metadata:** `update_project_metadata` with `projectId` and only the fields to change — `title`, `description` (markdown, real line breaks), `tags` (tag **names** from `get_all_tags`; the list is replaced). Keep `project.json` in sync.
- **Download files (pull from live):** call `prepare_project_download` with the `projectId` → get `downloadUrl`, then `node downloadProjectFiles.js <downloadUrl> projects/[project-slug]` to extract the live files to disk (edit, then re-upload).

> Requires the `challenge_author` access tier.

---

# Part 5 — Assignments

An **assignment** hands an existing **course** or a single **challenge** to your students — individually and/or by group — with a due date. It is an instructor action: it requires the `business` access tier and that every targeted student belongs to one of your groups. The final create is a single MCP call: `create_assignment` — but **assigning is a conversation**, the same shape the DojoCode in-app trainer assistant uses (it shows pickers; you have none, so you ask in plain text). Follow the interactive flow below: pick recipients, pick the source, set a due date, then create as a draft.

## Assignment folder structure

```
assignments/[assignment-slug]/
├── assignment.json          # The create payload you author (see format below)
└── assignmentCreate.json    # Platform response after creation ({ _id, ... })
```

A reference descriptor lives at `assignments/assignment-example/assignment.json`.

## assignment.json format

```json
{
  "title": "Week 1 — Arrays",
  "instructions": "Complete every lesson in the Arrays course.",
  "sourceType": "course",
  "courseId": "<courseId>",
  "groupIds": ["<groupId>"],
  "studentIds": [],
  "dueDate": "2026-07-15T23:59:00.000Z",
  "cutoffDate": "2026-07-18T23:59:00.000Z",
  "status": "draft",
  "autograding": { "enabled": true, "passingScore": 80 }
}
```

- `title` (3–120 chars), `sourceType`, and `dueDate` are **required**.
- `sourceType`: `course` → set `courseId`; `challenge` → set `challengeId`. Send only the one matching the source type (leave the other key out rather than sending `null`).
- Recipients: at least one entry across `groupIds` and `studentIds`. Use empty arrays for the side you are not targeting. Each `studentId` must belong to one of your groups.
- `dueDate` / `cutoffDate`: ISO 8601, real future dates. The platform replaces missing/past/invalid dates with a safe fallback, so always send a real future `dueDate`.
- `status`: `draft` (default — instructor publishes manually) or `published` (fan out immediately; only when explicitly asked).
- `autograding`: optional `{ enabled, passingScore (0–100) }`.

## Interactive assignment creation flow

This mirrors the in-app trainer assistant's `assign_existing_course` chain. The platform pops UI pickers for recipients and source; you **ask in plain text and list the options you fetch**. First make sure the right **organization workspace** is active (`get_my_organizations` → `select_organization`; see *Organization workspace* under Session start) — assignments and groups are scoped to it. Work the steps in order; don't call `create_assignment` until recipients + source + due date are settled.

### STEP 1 — Pick recipients (groups and/or individual students)

If the user already named a specific group or a student that exists in their roster, use it and skip the question. Otherwise:

1. Call `get_my_groups` (groups, each with its students) and/or `get_my_students` (paginated roster). Use `get_group` to expand a group's members when needed. These are scoped to the active organization workspace.
2. Present the groups/students as a concise numbered list and ask **who** the assignment is for (one or more groups, one or more individual students, or a mix). Wait for the reply.

Recipients become `groupIds[]` and/or `studentIds[]` — at least one entry across the two. Every `studentId` **must** belong to one of your groups (the platform rejects the call otherwise), so only offer students from your own roster.

> **Empty roster?** If the org has no students yet, grow it (owner/admin): `create_organization_user` to create a brand-new student account in the org, or `add_organization_member` to bring in an existing DojoCode account. Confirm with `list_organization_members`. New members still need to be in a **group** before they can be targeted individually — assign by group, or add them to a group first.

### STEP 2 — Pick the source (a course, a challenge, or a whole learning path)

1. Determine the source. If the user's wording is clear ("assign the arrays course" → `course`; "give them the FizzBuzz challenge" → `challenge`; "assign the Web Development learning path" → a learning path), use it. If ambiguous, ask which they want.
2. List candidates: `get_my_courses` / `get_courses` for courses (only **published** courses can be assigned), `get_my_challenges` / `get_challenges` (`status: "pending,approved"`) for challenges, `get_learning_paths` / `get_my_learning_paths` for learning paths (published ones only). Ask the user to pick one. Capture its `_id`.
   - **Shortcut:** if you just created a course in this session (you have its id in `courses/<slug>/courseCreate.json`), offer to assign *that* directly instead of re-listing.
3. **A whole learning path** is not a `create_assignment` source: call `assign_learning_path` instead (`learningPathId`, recipients, and either `courses: [{ courseId, dueDate }]` for a subset with their own deadlines, or `firstDueDate` + `daysBetween` to assign every course a fixed number of days apart — default a week). It creates one ordinary assignment per course, in the path's order. Reference payload: `assignments/assignment-example/assignLearningPath.json`.

### STEP 3 — Settle the details (you fill most of these)

- **`dueDate`** — ask for it if not given (e.g. "in two weeks", a date). Always send a real future ISO date; the platform normalizes missing/past/invalid values to ~1 month out. `cutoffDate` is optional.
- **`title`** — default to the source's own title (look it up with `get_course` / `get_challenge` by id). Don't ask. (`assign_learning_path` names every assignment after its course.)
- **`instructions`** — write a short, friendly, **student-facing** line yourself (e.g. "Please complete this course by the due date — reach out if anything's unclear."). Never put internal metadata here; students read it.
- **`autograding`** — optional `{ enabled, passingScore }`; only set if the user wants it.
- **`status`** — **always `draft`** unless the user explicitly says to publish/send now. The instructor publishes from the assignments page.

### STEP 4 — Create the assignment

1. Navigate to `assignments/[assignment-slug]/`. If `assignmentCreate.json` exists, stop unless recreating.
2. Author `assignment.json` (the agreed recipients, source, due date, instructions, status).
3. Call `create_assignment` with its contents.
4. Save the response to `assignmentCreate.json`.
5. Briefly confirm what was created (title + recipients + status) and remind the user they can publish it from the assignments page. Track delivery later with `get_student_assignments` and `get_assignment_progress`.

> Requires the `business` (instructor) access tier.

---

# Part 6 — Business Reports

A **business report** is a persisted snapshot of exactly ONE kind:

- **Groups report** (`type: "groups"`) — statistics over one or more of the instructor's **student groups**: overview stat cards, per-group comparison, skills radar with strengths/weaknesses, score distributions, completion timeline, and a per-student table.
- **Contest report** (`type: "contest"`) — strictly the **contest's leaderboard** (rank, score, solved challenges, total time, AI prompts, failed submits) for every participant.
- **Course report** (`type: "course"`) — the course's enrolled students ranked by **completion percent** (lessons + required challenges), with status and completion dates.
- **Hackathon report** (`type: "hackathon"`) — the hackathon's **ranking**: every submission with its average jury score, judges scored, submission time and likes, plus judge coverage and submissions per day. Provisional before judging ends, final after.

Reports are generated asynchronously and stay stored — the instructor revisits, regenerates, and exports them (CSV/PDF) from the reports page.

Use this whenever a business user asks for insights — "how is my class doing?", "give me the contest results", "who progressed the most on my course?", "compare my groups". Requires the `business` access tier and an active organization workspace.

## Interactive report flow

Generating a report is a short conversation — ask, then call:

### STEP 1 — Workspace + report type

1. Make sure the right organization workspace is active (`get_my_organizations` → `select_organization`; see *Organization workspace* under Session start).
2. Ask **what kind of report** they want — groups statistics, a contest's leaderboard, a course's progress, or a hackathon's ranking. Skip the question if the request already makes it clear ("how did the contest go?" → contest; "who won the hackathon?" → hackathon).

### STEP 2 — Pick the subject (depends on the type)

- **Groups** — call `get_my_groups`, present the groups as a concise numbered list, ask **which group(s)** (one, several, or all). Capture `groupIds`.
- **Contest** — list candidates with `get_contests` / `get_contest`, capture the `contestId`.
- **Course** — list candidates with `get_my_courses`, capture the `courseId`.
- **Hackathon** — list candidates with `get_hackathons` (`mine: true`), capture the `hackathonId`.

If the user already named the subject, resolve the id and skip the question. Default the **title** to something descriptive ("First Business Contest results"); don't ask unless the user cares.

### STEP 3 — Generate, poll, present

1. Call `generate_business_report` with `{ title, type, groupIds? | contestId? | courseId? | hackathonId? }`. It returns `{ reportId, status: "pending" }` — generation runs in the background and typically takes a few seconds.
2. Poll `get_business_report` with the `reportId` until `status` is `"completed"` (or `"failed"` — report the error and offer to retry by generating again).
3. Present the summary conversationally and per type — groups: the overview numbers, how the groups compare, top strengths/weaknesses and training priorities; contest / course / hackathon: the top of the leaderboard and the headline stats (participants / enrolled + completed / submissions + judges). Mention any `warnings` (empty groups, nobody participated, truncation). Don't dump the raw JSON.
4. Always end with the report link so the user can open the full tables and export CSV/PDF: `https://dojocode.io/business/reports/<reportId>`.

Use `list_business_reports` to answer "what reports do I have?" or to find an earlier report instead of generating a duplicate — offer the existing one's link first.

> `get_business_report` returns a token-budgeted **summary** (groups: overview + comparison + strengths/weaknesses; contest / course / hackathon: leaderboard top 10) — the full data, tables, and exports live on the report page.

---

# Part 7 — Hackathons

A **hackathon** is a **project competition**: participants register, get a **brief** when it starts, build a project in the DojoCode editor, submit it before the deadline, and a **jury of platform users** scores every submission on **criteria** during the judging window. Results and **DojoCode Token** prizes are published when judging ends. Unlike a contest, nothing is assembled from challenges — you author the brief and the criteria, and you pick the judges.

The final create is a single MCP call: `create_hackathon` — but, like contests, **planning a hackathon is a conversation**. Mirror the in-app flow: settle the plan in chat, resolve the judges, then create the draft. Hackathons are **organization-scoped** — make the right workspace active first (`get_my_organizations` → `select_organization`; see *Organization workspace* under Session start).

## Hackathon folder structure

```
hackathons/[hackathon-slug]/
├── hackathon.json          # The create payload you author (see format below)
└── hackathonCreate.json    # Platform response after creation ({ hackathonId, slug, editUrl, ... })
```

A reference descriptor lives at `hackathons/hackathon-example/hackathon.json`.

## hackathon.json format

```json
{
  "name": "Retro Arcade Jam",
  "theme": "Small browser games with an 80s arcade feel",
  "invitationDescription": "Two weekends, one cabinet. Build a browser game that would look at home in an 80s arcade and let a jury of makers play it.",
  "brief": "Build a browser game in the spirit of the 80s arcades...\n\nRules:\n\n- Any web framework...\n- Ship it as a DojoCode project and submit it before the deadline.",
  "visibility": "Community",
  "startDate": "2026-11-06T18:00:00.000Z",
  "endDate": "2026-11-15T22:00:00.000Z",
  "judgingEndDate": "2026-11-20T22:00:00.000Z",
  "criteria": [
    { "label": "Fun", "description": "Would you play it again?", "maxScore": 10 },
    { "label": "Execution", "description": "Completeness and technical quality of the build.", "maxScore": 10 }
  ],
  "juryUserIds": ["<userId>", "<userId>"]
}
```

- `name` is **required**; everything else has a default, but a hackathon without a `brief` and a jury **cannot be published**, so author both.
- **Three dates**, ISO 8601, in order: `startDate` (registration closes, brief revealed) < `endDate` (submission deadline) < `judgingEndDate` (results + prizes). Defaults: ~7, ~9 and ~12 days out. Use real future dates, and always include the UTC offset (`Z` or `+02:00`): a date without one is read as UTC, so a Bucharest 18:00 must be sent as `16:00:00Z` or `18:00:00+02:00`.
- `visibility`: `Community` (listed publicly) or `Private` (link only). Free-trial plans can only create private hackathons — the create call fails on Community, so ask or default to Private on a trial.
- `invitationDescription` — the public teaser (1–2 sentences), **distinct from the brief**. `brief` — the task: what to build, the rules, what the jury looks for (4–8 sentences, Markdown allowed). Hidden until the start.
- `criteria[]` — `label` + `maxScore` (1–100) + optional `description`. Defaults: Innovation, Execution, Design, Presentation, 10 points each. The `key` is derived from the label.
- `juryUserIds[]` — platform user ids. Resolve them with `search_users` (by username). The organizer is dropped automatically; a judge cannot participate.
- **Prizes are not part of the tool.** The organizer sets up and funds the prize pool on the edit page after creation; if the user brings prizes up, say exactly that.
- `theme` — one line used for the poster prompt. **Handled automatically by `create_hackathon` — do NOT put these in `hackathon.json`:** the URL `slug` (derived from `name`, made unique), `status` (`draft`) and the **poster + cover images** (generated best-effort).

## Interactive hackathon planning flow

### STEP 1 — Settle the plan (ask, don't assume)

In ONE concise numbered message, ask only for what the user has not said:

1. **Name and theme** — what participants build.
2. **Schedule** — start, submission deadline, judging end. Derive dates from a duration ("two weekends") and state them.
3. **Visibility** — Community or Private (default Community; Private on a free trial).
4. **Scoring criteria** — offer the defaults and accept changes.

Content is English regardless of the user's language (see *Content language*).

### STEP 2 — Resolve the jury

Ask who judges. For each name, call `search_users` with the username and confirm the match (id + username) with the user. At least one judge is needed to publish. Never invent ids.

### STEP 3 — Create the draft

1. Navigate to `hackathons/[hackathon-slug]/`. If `hackathonCreate.json` exists, stop unless recreating.
2. Author `hackathon.json` from the plan: distinct `invitationDescription` / `brief`, the three dates, `visibility`, `criteria`, `juryUserIds`, `theme`.
3. Call `create_hackathon` with the `hackathon.json` contents. The response carries `hackathonId`, `slug`, `editUrl`, `hackathonUrl`, `posterImage` and `coverImage`.
4. Save the response to `hackathonCreate.json`.
5. Confirm with `get_hackathon`, then report the name and the **edit link** (always on `https://dojocode.io`):

   `https://dojocode.io/business/hackathon/edit/<hackathonId>`

   and the three things left before publishing: review the brief, fund the prizes on the edit page, publish.

> Requires the `contest_author` access tier on the DojoCode account.

## Editing, publishing, results

- `update_hackathon` edits a **draft** you organize — send only the changed fields; `criteria` and `juryUserIds` replace the whole list; the `slug` is immutable. Read the current values with `get_hackathon` first.
- `publish_hackathon` publishes a draft (status `public`): registration opens, the jury is notified, and the brief/criteria/jury are locked. It fails without a brief, without a judge, with dates out of order or in the past, or — on a trial — with Community visibility. Only when the user explicitly asks. Pass `status: "draft"` to unpublish one that has not started and has no registrations.
- `get_hackathons` lists community hackathons by phase (`upcoming` / `active` / `judging` / `finished`) or, with `mine: true`, the caller's own (drafts included). `get_hackathon` returns one, with the brief when the caller may see it.
- `get_hackathon_results` returns the ranking, the prize winners and the top submissions of a **finished** hackathon (empty before). For the full picture — ranking, judge coverage, submissions per day, CSV/PDF — generate a **hackathon report** (Part 6, `type: "hackathon"`).

---

# MCP command reference — non-challenge resources

The challenge MCP commands are documented in Part 1. The resource-creation commands for the other types:

| Command | Resource | Purpose | Required params |
|---------|----------|---------|-----------------|
| `create_contest` | Contest | Create a timed contest from existing challenges | `name`, `description`, `startDate`, `endDate` (+ optional `invitationDescription`, `finalDescription`, `visibility`, `aiEnabled`, `aiMaxPromptsPerChallenge`, `challenges[]`) |
| `update_contest` | Contest | Edit a **draft** contest (send only changed fields; `slug` immutable) | `contestId` (+ any editable fields) |
| `get_course_categories` | Course | List the catalog categories (`_id`, name, translations) to pick a course's `category` from | _(none)_ |
| `create_course` | Course | Create a guided course (chapters → lessons) from existing challenges | `title` (+ optional `slug`, `description`, `category`, `visibility`, `status`, `nodes[]`) |
| `update_course` | Course | Edit a **draft** course (metadata / add / update / delete / reorder lessons) | `courseId`, `action` (+ the fields that action needs) |
| `create_learning_path` | Learning Path | Create an ordered learning path from existing courses (active organization's, or official for super admins) | `title`, `courses[]` (+ optional `slug`, `description`, `levels`, `icon`, `status`) |
| `update_learning_path` | Learning Path | Edit a learning path (send only changed fields; `courses` replaces the list; slug immutable) | `learningPathId` (+ any editable fields) |
| `delete_learning_path` | Learning Path | Delete a learning path (its courses, assignments and progress stay) | `learningPathId` |
| `assign_learning_path` | Learning Path | Assign a published learning path: one assignment per course, in order | `learningPathId` (+ recipients, `courses[]` or `firstDueDate`/`daysBetween`, `instructions`, `status`) |
| `create_project` | Project | Create a sandbox project from a template (files uploaded separately) | `title`, `slug`, `template` (+ optional `description`, `tags`, `dependencies[]`, `files`) |
| `update_project_metadata` | Project | Edit a project's title / description / tags | `projectId` (+ fields to change) |
| `update_project_dependencies` | Project | Add/update/remove ONE package (validated against the template registry; waits for the install and reports `installation.status`) | `projectId`, `action`, `name` (+ optional `version`) |
| `prepare_project_upload` | Project | Get a one-time upload URL for a project's files (zip) | _(none)_ |
| `prepare_project_download` | Project | Get a one-time download URL for a project's files (zip) | `projectId` |
| `create_assignment` | Assignment | Assign a course or a challenge to students/groups | `title`, `sourceType` (`course` / `challenge`), `dueDate` (+ `courseId` / `challengeId` + recipients) |
| `create_hackathon` | Hackathon | Create a hackathon **draft** (brief, criteria, jury; poster + cover generated) | `name` (+ `invitationDescription`, `brief`, `theme`, `startDate`, `endDate`, `judgingEndDate`, `visibility`, `criteria[]`, `juryUserIds[]`) |
| `update_hackathon` | Hackathon | Edit a **draft** hackathon (send only changed fields; `criteria` / `juryUserIds` replace the list; `slug` immutable) | `hackathonId` (+ any editable fields) |
| `publish_hackathon` | Hackathon | Publish a draft (`public`) or unpublish one that has not started (`draft`) | `hackathonId` (+ optional `status`) |
| `search_users` | Hackathon | Find platform users by username — to resolve judge ids | `username` (+ optional `limit`) |
| `generate_business_report` | Business Report | Start generating a persisted report of one kind — groups statistics, contest leaderboard, course progress, or hackathon ranking (async — poll with `get_business_report`) | `title`, `type` (`groups` / `contest` / `course` / `hackathon`) (+ `groupIds[]` / `contestId` / `courseId` / `hackathonId` matching the type) |
| `get_business_report` | Business Report | Report status; once completed, a type-specific summary (groups: overview + comparison + strengths/weaknesses; contest / course / hackathon: leaderboard top 10) + report URL | `reportId` |
| `list_business_reports` | Business Report | List the workspace's reports (id, title, status, generatedAt) | _(optional `limit`)_ |
| `get_current_organization` | Organization | Show the active workspace (`_id`/`name`/`role`/`plan`) or personal; read-only, no side effects | _(none)_ |
| `select_organization` | Organization | Set the active workspace (omit id → personal). Run before org-scoped work | _(optional `organizationId`)_ |
| `create_organization` | Organization | Create a new organization (caller becomes owner) | `name` |
| `list_organization_members` | Organization | List an org's members (owner/admin) | `organizationId` |
| `create_organization_user` | Organization | Create a new user account + add to the org | `organizationId`, `email`, `password`, `username`, `firstName`, `lastName` (+ optional `role`) |
| `add_organization_member` | Organization | Add an existing account to the org by email/userId | `organizationId`, `role` (+ `userId` or `email`) |
| `update_member_role` | Organization | Change a member's role (`admin`/`member`) | `organizationId`, `membershipId`, `role` |
| `remove_member` | Organization | Remove a member from the org | `organizationId`, `membershipId` |

Read-only / supporting commands you will use to resolve IDs and confirm results: `get_my_organizations`, `get_current_organization`, `get_challenges`, `get_my_challenges`, `get_contests`, `get_upcoming_contests`, `get_contest`, `get_contest_leaderboard`, `get_contest_analytics`, `get_hackathons`, `get_hackathon`, `get_hackathon_results`, `get_courses`, `get_my_courses`, `get_course`, `get_lesson`, `open_course`, `get_learning_paths`, `get_my_learning_paths`, `get_learning_path`, `get_projects`, `get_my_projects`, `open_project`, `open_edit_project`, `get_my_groups`, `get_group`, `get_my_students`, `get_student_assignments`, `get_assignment_progress`, `get_business_report`, `list_business_reports`.

## Resource edit links (always use these)

After **creating or editing** a course, learning path or contest, show the user a clickable edit link. Always build it on the public site `https://dojocode.io` — **never** the local API host (e.g. `localhost:8833`) or the configured frontend host. Substitute the `_id` returned by the create/update tool:

- **Course** → `https://dojocode.io/courses/edit/<courseId>`
- **Learning path** → page `https://dojocode.io/learning-paths/<slug>`; edited at `https://dojocode.io/manage-learning-paths`
- **Contest** → `https://dojocode.io/business/contest/edit/<contestId>`
- **Hackathon** → `https://dojocode.io/business/hackathon/edit/<hackathonId>`
- **Project** → `https://dojocode.io/project/edit/<projectId>`
- **Business report** → `https://dojocode.io/business/reports/<reportId>`

## Per-resource workflow summary

- **Organization / workspace** (Session start): `get_my_organizations` → `select_organization` before any business work (contests, assignments, groups). Manage the roster with `list_organization_members` / `create_organization_user` / `add_organization_member` / `update_member_role` / `remove_member`.
- **Challenge** (Part 1): author files → `create_challenge` → `add_variation` (per template) → `createExportContent.js` → `prepare_file_upload` → `uploadChallengeFiles.js` → run tests → `get_challenge_edit_url`. Manage packages with `update_challenge_dependencies` (then sync the local manifest — see the dependency workflow).
- **Contest** (Part 2): **interactive** — select the workspace (`get_my_organizations` → `select_organization`) → gather requirements (challenges-per-contest + suggestion count + AI assistant) → discover challenges → propose suggestions (with distinct invitation/final descriptions) & let the user pick → author `contest.json` → `create_contest` → save `contestCreate.json`. Edit a **draft** contest with `update_contest`.
- **Course** (Part 3): **interactive** — gather requirements (ask) → discover challenges (`get_challenges` with `status: "pending,approved"`) → propose an outline with chapters & get approval → author `course.json` → `create_course` → save `courseCreate.json`. Edit a **draft** course with `update_course` (metadata / add / update / delete / reorder lessons).
- **Learning Path** (Part 3B): **interactive** — select the workspace (owner/admin) → gather the goal + levels → find courses (`get_my_courses` / `get_courses`) → propose the ordered list & get approval → author `learningPath.json` → `create_learning_path` → save `learningPathCreate.json`. Edit with `update_learning_path`, publish with `status: "published"` once every course is published, assign with `assign_learning_path`.
- **Project** (Part 4): scaffold raw files (copy a `projects/project-samples/*`) → `create_project` (title/slug/template/description/tags) → `createProjectContent.js` → `prepare_project_upload` → `uploadProjectFiles.js`. Pull live files with `prepare_project_download` → `downloadProjectFiles.js`. Manage packages with `update_project_dependencies` (then sync the local manifest — see the dependency workflow in Part 1).
- **Assignment** (Part 5): **interactive** — select the workspace (`get_my_organizations` → `select_organization`) → pick recipients (`get_my_groups` / `get_my_students`) → pick source (`get_my_courses` / `get_my_challenges`, or a learning path via `assign_learning_path`) → settle due date + student-facing instructions → author `assignment.json` → `create_assignment` (draft) → save `assignmentCreate.json`.
- **Business Report** (Part 6): **interactive** — select the workspace → ask what KIND of report (groups statistics / contest leaderboard / course progress / hackathon ranking) → pick the subject (`get_my_groups` / `get_contests` / `get_my_courses` / `get_hackathons`) → `generate_business_report` → poll `get_business_report` until completed → present the summary + the report link. Reuse existing reports via `list_business_reports` before generating duplicates.
- **Hackathon** (Part 7): **interactive** — select the workspace → settle the plan in chat (name/theme, three dates, visibility, criteria) → resolve the judges with `search_users` → author `hackathon.json` → `create_hackathon` → save `hackathonCreate.json` → report the edit link and what is left (brief review, funding, publish). Edit a **draft** with `update_hackathon`; publish with `publish_hackathon` only on request.
