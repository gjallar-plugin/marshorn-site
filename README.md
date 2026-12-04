# Gjallar — Static Website (Marshorn Technologies Co., Ltd.)

A dependency-free static website (`index.html` + `styles.css` + `script.js`,
no build step) intended for startup-program applications that require
"a working website."

**Naming convention used on this site:** `Gjallar` is the product/project
name (unchanged); `Marshorn Technologies Co., Ltd.` is the legal entity
behind it (shown in the header suffix, the Contact card, and the footer
copyright line) — similar to "Gemini, by Google."

**Production domain:** `https://marshorn.com` (also `https://www.marshorn.com`
once DNS is configured).

**Pitch deck:** `pitch-deck.html` (10 landscape slides). Open it and use
Print → Save as PDF (layout: landscape, margins: none, backgrounds: on).
A generated `Gjallar-Pitch-Deck.pdf` may also be in this folder for uploads.

## Before you deploy — customize these

1. **Legal entity name** — currently "Marshorn Technologies Co., Ltd."
   Update in `index.html` (`<title>`, `.brand-suffix`, the Contact card's
   "Legal Entity" field, and the footer) if the registered name changes.
2. **Contact email** — currently `scott.fang@marshorn.com` in `index.html`.
   Keep this on the `marshorn.com` domain for startup-program applications.
3. **Founder profiles** — Team card links to
   [github.com/Scottman625](https://github.com/Scottman625) and
   [LinkedIn](https://www.linkedin.com/in/scottfang6a6965753951).
4. **Domain** — apex domain is `marshorn.com` (see `CNAME` in this folder).
   Configure DNS as described below under GitHub Pages.
5. **Team / stage copy** — Company, Product stage, Evidence, and Team sections
   should stay aligned with what is actually frozen vs still unpublished.

## Content rules (December 2026 revision)

`index.html` is bilingual: every English element (`data-lang-en`) has a
Chinese twin (`data-lang-zh`). Keep both in step. Follow these rules when
editing the copy:

1. **One main axis: the permission change.** Map → Decide → Prove. Do not
   re-widen the story to new platforms or products without a reason.
2. **No engineering metrics in the main copy** (test counts, record counts,
   token ratios). Describe what runs and label its evidence level:
   *Live* (real machines), *Sandbox* (local emulator), *Simulation* (model of
   the lab). Identifiers and the scale benchmark live in the "For engineers"
   block.
3. **State the limits next to the claims.** The "What we have not shown yet"
   cards are part of the page, not an afterthought.
4. **NVIDIA Inception appears once**, in the contact card, as "Member of
   NVIDIA Inception". Never "partner", "backed by" or "endorsed by".
5. **No dates in the roadmap.** Steps start when the previous step's results
   hold.
6. **The "Try a decision" panel shows real engine output.** Cases 1–3 are the
   README example of `gjallar-defender-suite/decide/`; cases 4–5 are variants
   on the same fixture. If the decision table changes, re-run the engine and
   update the panel.
7. **Comparison is fair.** Name other products only as category examples, and
   keep the "not yet benchmarked" note until a side-by-side test exists.
8. **Never commit files under `internal/`.** The deploy workflow publishes the
   whole repository root, so anything tracked becomes public. `internal/` is
   gitignored for that reason.
9. **The scale benchmark table is a measurement, not a claim.** Re-run it
   before changing the numbers:
   `python scripts/bench_decide.py --manifest ../gjallar-ad-agent-lab/data/topology/topology_lab_ad.json --sizes 5x6,10x5,20x4,50x3,100x2,200x2,300x2,400x2 --out <temp file>`
   (about two minutes; write the report outside the shared evidence corpus).

`pitch-deck.html` and `Gjallar-Pitch-Deck.pdf` were **not** updated with this
revision and still carry the November 2026 messaging and numbers.

## Deploy: GitHub Pages + marshorn.com

A workflow at `.github/workflows/deploy-site.yml` publishes this `site/`
folder automatically on every push to `main` that touches `site/` or the
workflow file.

### 1. Enable GitHub Pages (required once, before deploy succeeds)

The workflow will fail with `Get Pages site failed … Not Found` until Pages
is enabled. The default `GITHUB_TOKEN` cannot turn Pages on for you.

1. Open https://github.com/gjallar-plugin/gjallar-adversarial/settings/pages
2. Under **Build and deployment → Source**, choose **GitHub Actions**
   (not "Deploy from a branch").
3. Re-run the failed workflow: **Actions → Deploy static site → Re-run all
   jobs**, or push any change under `site/`.
4. Temporary URL after the first success:
   `https://gjallar-plugin.github.io/gjallar-adversarial/`

### 2. Attach the custom domain in GitHub

1. Still under **Settings → Pages → Custom domain**, enter `marshorn.com`.
2. Check **Enforce HTTPS** after DNS has propagated (GitHub will provision
   the certificate; this can take a few minutes to a few hours).
3. Optionally also add `www.marshorn.com` as a redirect/alias in the same
   Pages settings once apex DNS is working.

The repo already includes `site/CNAME` with:

```text
marshorn.com
```

GitHub Pages will keep that domain selected across deploys.

### 3. Configure DNS at your registrar (for marshorn.com)

At the DNS panel where you bought `marshorn.com`, create:

| Type | Host / Name | Value | Notes |
|------|-------------|-------|-------|
| **A** | `@` (apex) | `185.199.108.153` | GitHub Pages |
| **A** | `@` | `185.199.109.153` | GitHub Pages |
| **A** | `@` | `185.199.110.153` | GitHub Pages |
| **A** | `@` | `185.199.111.153` | GitHub Pages |
| **CNAME** | `www` | `gjallar-plugin.github.io` | org Pages host for this repo |

Do **not** point the apex `A` records at a random host; use the four GitHub
Pages IPs above (current official values).

Propagation tip: after saving DNS, wait until
`https://marshorn.com` resolves, then turn on **Enforce HTTPS** in GitHub
Pages if it was still greyed out.

### 4. Verify

```bash
# Should show GitHub Pages IPs
nslookup marshorn.com

# Should return HTTP 200 once deploy + DNS + TLS are ready
curl -I https://marshorn.com
```

> Note: if this repository is private and your plan does not include private
> Pages, either make the repo public, publish `site/` from a separate public
> repo, or use Netlify / Cloudflare Pages instead.

## Other deploy options

### Netlify

1. Go to <https://app.netlify.com/drop>.
2. Drag the `site/` folder onto the page.
3. Add `marshorn.com` under **Site settings → Domain management**.

### Vercel

```bash
npm i -g vercel
cd site
vercel --prod
```

### Cloudflare Pages

1. Create a Pages project from this Git repository.
2. Set **Build output directory** to `site` and leave the build command empty.
3. Attach `marshorn.com` under **Custom domains**.

## Local preview

```bash
python -m http.server 8080
```

Then open <http://localhost:8080> in a browser.
