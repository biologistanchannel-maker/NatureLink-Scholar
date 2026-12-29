# Nature Link Scholars — Full Package v3

Original scholar/institution ranking mini-website for **Hindukush Biodiversity**,
ready to integrate at `scholars.hindukushbiodiversity.com/`
(or a `scholars.` subdomain). Static HTML/CSS/JS + JSON data + Python backend
scripts. No build step, no database server, £0 on existing hosting or any free
static host (Netlify / Vercel / Cloudflare Pages / GitHub Pages).

> **Honesty note:** this package is *functionally equivalent in scope* to
> commercial scholar-ranking sites (menus, profiles, certificates, badges,
> verification) but it is an **original** design, text, branding and
> methodology. It does **not** copy ScholarlyIndex (or any other provider) and
> cannot reproduce their proprietary dataset or ranks exactly. It uses the same
> *open-data approach*: harvest public metadata, compute bibliometrics, rank
> within cohorts, freeze a versioned edition. Verify every record before
> publishing.


## v3 (2026-12-29) — seed cohort + advanced search
- Prominent homepage hero search; scholar search criteria: name, institution,
  country, field, subfield, min citations, min h-index, min score, rank within
  top N, lifetime / five-year (2021–2025) window; sorting by rank, citations,
  h-index, score, works, name. Institution search: sort + min scholars/citations.
- Data: 160 seed scholars (40/field) + aggregated institutions from Europe PMC
  most-cited papers per field (sampled lower-bound metrics, labelled on site).
  OpenAlex (CC0) is the production source; its shared free API budget was
  exhausted 2026-12-29 (HTTP 429). Rebuild with a free key:
  `OPENALEX_API_KEY=... python3 scripts/build_v3_data.py --source openalex`
  (verify subfield IDs in the script first). Kishwar Ali owner-supplied record
  preserved, verification pending, excluded from cohort rank. No demo data.

## Menus / pages (shared header nav + footer on every page)
Home · Top 1000 Scholars · Top 1000 Institutions · Fields (20 major fields) ·
Rankings (lifetime + five-year windows, field/topic) · Scholar Search ·
Institution Search · Scholar profile · Institution profile · Methodology ·
Release Policy · Certificate Verification (enter ID) · Badge / Embed ·
Claim / Correction · Partnerships · About · Contact · FAQ · Privacy · Terms.

All tables/searches are data-driven from `data/*.json`:
`scholars.json`, `institutions.json`, `fields.json`, `certificates.json`
(verification registry). Sample data is labelled: Kishwar Ali = owner-supplied
sample (906 citations, 56 works, h-index 18, rank #876/11,632, Top 7.53%);
demo scholars/institutions were removed 2026-12-29; only the owner-supplied Kishwar Ali record remains, verification pending.

## Backend data pipeline — "same way" as ranking services
`scripts/pipeline.py` (stdlib only) + `scripts/fetch_openalex.py`:

1. **Harvest** from OpenAlex API (CC0, free, no key): authors, works,
   citations, institutions, fields/topics, ORCID. Crossref for DOI checks.
2. **Compute** per scholar: total/non-self citations, works, h-index,
   D-index-style discipline index, self-citation rate, authorship leadership
   (single/first/last/corresponding/co-author), for **lifetime** and
   **five-year** windows.
3. **Rank** within field/topic cohorts: world + national rank, percentile,
   original Nature Link Scholars Score (Impact 40 / Consistency 25 /
   Leadership 20 / Integrity 15 — see `methodology.html`).
4. **Freeze an edition** with data cutoff + version; write the certificate
   verification registry.
5. **Certificates/badges** generated from the same JSON.

```bash
export OPENALEX_EMAIL=you@example.com        # polite pool
python3 scripts/pipeline.py --search "Kishwar Ali"     # find candidates (verify identity!)
python3 scripts/pipeline.py --orcid 0000-0000-0000-0000 --slug kishwar-ali
python3 scripts/pipeline.py --rerank
python3 scripts/pipeline.py --edition 2026 --cutoff 2025-12-31 --freeze
pip install reportlab qrcode pillow
python3 scripts/make_certificate.py kishwar-ali        # any slug
```
Known limits: OpenAlex author records can merge/split people — always
identity-check (ORCID/institution page) before publishing. Self-citation rate
needs a citing-work authorship audit for production accuracy; the pipeline
flags it rather than inventing it.

### Scheduled updates
- GitHub Actions example included: `.github/workflows/update-data.yml`
  (weekly cron + manual dispatch; add one pipeline line per verified scholar).
- Or server cron: `17 3 * * 1 cd /path/to/nature-link-scholars && python3 scripts/pipeline.py --rerank`

## Certificate
`scripts/make_certificate.py <slug>` → A4 landscape PDF with: small Nature Link
Scholars logo (leaf/mountain mark, also in header/badge/favicon), "Top 1000
Scholar — Verified Ranking Certificate", scholar name, scholar ID, institution,
honour line (e.g. World Top 2% — sample wording), field, world/national rank,
percentile, score, edition + data cutoff, metrics row (lifetime citations,
lifetime works, global h-index, D-index, self-cite rate), issued date,
certificate ID, QR code to
`scholars.hindukushbiodiversity.com/verify.html?id=…`,
methodology URL, signature line, and the not-a-qualification disclaimer.

## Integration into Hindukushbiodiversity.com
1. Upload this folder as `nature-link-scholars/` in your site root (relative
   links throughout — works in a subfolder unchanged), or point a
   `scholars.hindukushbiodiversity.com` subdomain at it.
2. Add a menu/tab link "Nature Link Scholars" → `/nature-link-scholars/`.
3. Populate verified data via the pipeline; wire `claim.html` to Netlify
   Forms / Formspree / your CMS inbox; set a real contact email.
4. Optional: pretty URLs (`/scholar/kishwar-ali`) via host rewrites.

## Legal
Don't copy another ranking site's design, text, logo or data. OpenAlex data
is CC0; don't scrape Google Scholar. Handle claim/removal requests (UK GDPR);
keep the disclaimer that rankings/certificates are information records, not
qualifications, licences or endorsements.
