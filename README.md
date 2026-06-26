<div align="center">

# ✦ Preact CSV Pivot Workbench

**A local CSV analytics workbench with Papa Parse, pivot aggregation, charts, and export.**

![Preact](https://img.shields.io/badge/Preact-10-673ab8?style=for-the-badge&logo=preact&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=ffffff)
![Papa Parse](https://img.shields.io/badge/Papa_Parse-CSV-16a34a?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## ✨ Highlights

- **Real CSV Parsing:** Uses `papaparse` for string and file-based CSV ingestion.
- **Pivot Builder:** Select dimension, measure, and aggregation mode: sum, average, or count.
- **Pre-Pivot Filtering:** Filters source rows before aggregation for quick segment analysis.
- **Top-N Views:** Limits visible pivot groups for compact chart and table review.
- **Live Chart:** Displays pivot output as proportional horizontal bars.
- **Export:** Copy or download the aggregated pivot result as CSV.
- **Responsive Analytics:** Controls, chart, and table stack cleanly on mobile.

## 🧱 Project Structure

```text
src/
|-- main.tsx
|-- app.tsx           # Papa Parse ingestion, pivot builder, chart, export actions
`-- index.css
```

## 🛠️ Tech Stack

- Preact 10 with Vite 8
- TypeScript 6
- Tailwind CSS 4
- `lucide-preact`
- `papaparse`

## 📦 Included Sample Data

- `public/sample-sales.csv` includes a small regional sales dataset.
- Use the in-app **Load sample** action to parse the bundled CSV exactly like an imported file.

## 🚀 Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## 🔌 Extension Notes & Nuances

- Papa Parse currently runs on the main thread for clarity; enable worker parsing for very large CSV files.
- The sample dataset is editable directly in the UI and resettable with one action.
- Add persisted saved views if the workbench becomes a repeated reporting tool.

## 🧪 Build & Checks

```bash
npm run build
npm run preview
```

## 🌐 Vercel Deployment

The repository includes a Vite-ready `vercel.json` with SPA rewrites.

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 📄 License

MIT License. See [LICENSE](./LICENSE).
