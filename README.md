# Empirical Indian Constitutional Law Dashboard

A zero-backend, static web dashboard hosting the Empirical Indian Constitutional Law Research Portfolio (1950-2026).

## What Is Hosted

- **14 Empirical Studies**: Papers 1-10 (completed empirical studies), Wave-3 cross-paper syntheses (Papers 11-13), and the external Indian Legal Scholarship Audit module (`ext_scholarship_audit`, 159,092 documents across 162 repositories).
- **ICLP Blog Knowledge Graph (2013-2026)**: Interactive standalone graph (`public/webgraph/webgraph.html`) linked directly from the dashboard header.
- **Replication Archive**: 14 compiled manuscript PDFs and 17 replication CSV datasets stored under `public/downloads/`, plus pre-compiled static JSON payloads under `public/data/`.
- **7 Interactive Views**: Overview, Judges, High Courts, Doctrines, Timeline (1950-2026), Cases Browser (2,363 coded rulings and claims), and Scholarship Audit.

## Local Development

```bash
npm install
npm run dev
```

To typecheck and build a production bundle:

```bash
npx tsc --noEmit && npm run build
```

## How to Expand with Future Papers or Experiments

Adding a new study or experiment takes three steps:

1. **Register data and downloads**: Add the new study entry, PDF path, and CSV exports in `scripts/build_dashboard_data.py`, or drop pre-aggregated static JSON files directly into `public/data/ext_<id>/`.
2. **Rebuild static payloads and bundle**:
   ```bash
   python3 scripts/build_dashboard_data.py && npm run build
   ```
3. **Commit and push to `main`**:
   ```bash
   git add . && git commit -m "Add new study" && git push
   ```
   The GitHub Actions workflow (`.github/workflows/deploy.yml`) builds and auto-deploys the updated site to GitHub Pages in about 45 seconds.
