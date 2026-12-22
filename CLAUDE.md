# CLAUDE.md — atanu.online

`PORTFOLIO_SPEC.md` is the source of truth. Read it before any change. This file is the short version.
`docs/DESIGN.md` describes the current look, motion and code layout and wins over the visual parts of the spec. `docs/ARCHITECTURE.md` explains the recruiter-first structure (`/quick/`, `/projects/<slug>/`); agent briefs live in `docs/agents/`.

## Hard rules
1. **No git writes.** Never run `git commit`, `git push`, `git merge`, `git rebase`, `git tag`, `gh pr create`, or anything that writes to GitHub. Atanu commits and pushes himself. Allowed: `git status`, `git diff`, `git log`, `git add`.
   At the end of each chunk/phase: run checks, `git add -A`, show `git status --short`, then print
   `✅ Ready to commit — run: git commit -m "<message>" && git push` and wait for "done".
2. **No invented facts or metrics.** Facts come only from `content/linkedin.pdf`, the GitHub API/READMEs for `techatanu`, or Atanu. Unknowns → `TODO(atanu): …` in `content/data.ts`. Project numbers must match the repo's own README.
3. **References are mood boards only.** Never import, ship, trace, or texture-map anything in `references/`. The vortex reference is Doğan Ural's artwork — the vortex must be an original procedural composition.
4. **Static export only** (`output: 'export'`). No API routes, server actions, middleware, or SSR-only features.
5. **Every animated effect has a `prefers-reduced-motion` / no-JS fallback** (the real content stays visible).
6. **Ask before** installing anything not in spec §3, and before asking Atanu to open Figma, Stitch, or any other external tool (then say exactly what to click/paste and what to send back).
7. No AI attribution in files, commit messages, or READMEs. Secrets live in `.env` (gitignored) with a `.env.example`.

## Content
- All copy lives in `content/data.ts` (typed). Components read from it; never hard-code facts in JSX.
- Location shown: **Rishihood University, Sonipat, Haryana**. Public email: `atanuadhikari5@gmail.com`.

## Stack
Next.js (App Router, TS, `src/`) · plain CSS with custom properties for the home page · Tailwind v4 utilities on `/quick/` and case studies · lucide-react · Playwright · ESLint + Prettier. No animation library: do not add GSAP, Lenis or three.js back.

## Architecture
`src/app/(home)` = the scrapbook home page, `src/app/(pages)` = the calm pages. Home components are server components in `src/components/scrapbook/`; all motion comes from one client component, `ScrapbookMotion.tsx`, and the modules in `scrapbook/motion/` (one throttled scroll listener + one rAF loop). Styles are in `src/styles/`. Details: `docs/DESIGN.md`.

## Commands
```bash
npm run dev          # local dev server
npm run build        # static export → out/
npm run lint         # ESLint
npx tsc --noEmit     # type check
npx playwright test  # run `npm run build` first; behaviour, contrast, reduced-motion, no-JS + screenshots in test-results/screens/
node scripts/make-cursors.mjs  # regenerate src/styles/cursor.css from the pixel grids

# portrait cut-out (approved local tooling: rembg in .venv, Python 3.11; .venv/ and .u2net/ are gitignored)
U2NET_HOME=.u2net .venv/bin/python scripts/make-portraits.py   # atanu.jpg → atanu-cutout.webp, atanu-hero.webp, design/figma/atanu-hero.png
```

## Git / deploy
Repo: `techatanu/portfolio` (public). **Live since 13 Nov 2026:** atanu.online is this Next.js site, deployed by `.github/workflows/deploy.yml` (GitHub Actions → Pages) on every push to `main`; Pages source is "GitHub Actions", custom domain `atanu.online` (`public/CNAME`).
The old static HTML site is kept on branch `old-site` — rollback = Settings → Pages → Source "Deploy from a branch" → `old-site`. `brutalist` matched `main` at launch; `redesign` holds the earlier navy design.
Atanu runs every `git commit`/`push`/`merge` himself.
Note: inside the Claude sandbox, pip needs `--use-deprecated=legacy-certs`.

## Design decisions that override the spec (Atanu, Dec 2026 — branch `scrapbook`)
- **Look:** loud scrapbook / punk zine / neo-brutalist, inspired by the look and behaviour of debz.in (credited in the footer). Never copy that site's code, wording, photo, icons, cursors or project details. Tokens for both themes: `src/styles/tokens.css`. Dark is the default.
- **Sections:** `#home` → tape → `#about` → tape → `#work` (featured project + receipt, then the sideways gallery) → tape → `#contact` + footer. Timeline and "What I'm looking for" live on `/quick/` only.
- **Still out:** WebGL / 3D scenes, starfield, black hole, level HUD, the photo dissolve.
- **Projects:** only the repos pinned on github.com/techatanu, in profile order (`pinnedRepos` in data.ts). Re-check the pins when asked. A new project gets the default gallery card until it has an entry in `GalleryCard.tsx`.
- **Infant State Recognition:** never show 78.6% accuracy without 38.1% macro F1.
- `TODO(atanu)` text is never rendered, in dev or production (`src/lib/content.ts`).
- Local preview: `npm run preview` (no-cache server, `scripts/serve-out.py`); add `?v=N` after rebuilding.

## Budgets (spec §4.5)
LCP < 2.5 s on 4G mobile · CLS ≈ 0 · initial JS < 350 KB gz · 60 fps desktop / 45+ mobile · Lighthouse mobile Perf ≥ 85, A11y ≥ 95, SEO 100.
Only report fps/Lighthouse numbers actually measured.

## Phases
0 Intake → 1 Design (optional) → 2 Scaffold → 3 Grid Hall → 4 Vortex + transition → 5 Story polish → 6 Hardening → 7 Deploy setup. Stop at every 🛑 CHECKPOINT with screenshots and wait for Atanu.
