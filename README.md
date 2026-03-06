# Merchandising Hub — Listing Page Optimizer

A visual analytics dashboard that explains how the **Listing Page Optimizer (LPO)** ranks products across catalog listing pages. Built for commerce merchandisers who need to understand *why* a product holds its position — not just *what* position it holds.

## What It Does

The LPO ranking model assigns each product a score based on behavioral signals. This dashboard decomposes that score into three interpretable factors and lets merchandisers explore, compare, and simulate ranking changes.

### The Three Factors

| Factor | What It Captures | Signals |
|--------|-----------------|---------|
| **Momentum** | Recent velocity and trending demand shifts | Daily click/cart/purchase velocity, click/purchase/cart trends |
| **Conversion Efficiency** | How effectively a product converts attention into action | Click-through rate, purchase rate, brand CTR |
| **Engagement** | Cumulative customer interaction volume | Total clicks, add-to-carts, purchases |

Each product's LPO score is fully decomposed across these three factors — they sum exactly to the total score with no hidden residual.

## Pages

### 1. Listing Page Overview

Grid of all PLPs showing product counts and a dominance bar indicating the factor split across each listing page.

### 2. Ranking Explorer

The main analysis view. A sortable table of all products on a PLP showing:

- **Score decomposition** — waterfall chart breaking the LPO score into factor contributions
- **Factor profile radar** — product percentiles vs. the PLP average baseline
- **Feature breakdown** — individual signal values grouped by factor
- **Rank stability** — percentile stability score

### 3. Compare Products

Select two products on the same PLP to understand their ranking gap:

- **Side-by-side summary cards** with factor contribution bars
- **Gap waterfall chart** — which factors drive the score difference
- **Radar overlay** — factor profile comparison
- **Key Insights** — structured bullet points identifying the primary differentiator, counterbalance, and recommendation
- **Summary narrative** — concise prose explanation of the ranking gap
- **Feature-by-feature table** — every signal compared with diffs

### 4. What-If Simulator

Adjust factor multipliers with sliders to simulate ranking changes. See predicted position, which products would be leapfrogged or passed, and the new score in real time.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 |
| Build | Vite 6 |
| Styling | Tailwind CSS 3 |
| Charts | Recharts |
| Animation | Framer Motion |
| Icons | Lucide React |
| Fonts | Outfit (display), JetBrains Mono (data), Newsreader (editorial) |

## Project Structure

```
src/
├── main.jsx                  # Entry point
├── App.jsx                   # Router + layout wrapper
├── index.css                 # Tailwind directives + component classes
├── data/
│   ├── dataset.js            # PLP definitions, factor config, product data
│   └── analysis.js           # Score decomposition, enrichment, gap analysis, simulation
└── components/
    ├── Layout.jsx             # Sidebar navigation shell
    ├── Dashboard.jsx          # PLP overview grid
    ├── RankingExplorer.jsx    # Ranking table + product detail panel
    ├── ComparisonView.jsx     # Side-by-side product comparison
    └── WhatIfSimulator.jsx    # Factor adjustment simulator
```

## Data

Four PLPs are included:

- **Women's Dresses** — derived from real sampled commerce data (20 products)
- **Men's Running Shoes** — generated with consistent distributions
- **Smart Home Devices** — generated
- **Organic Skincare** — generated

Each product has 12 behavioral features spanning the three factors. The first PLP uses real data; the rest are seeded with a deterministic PRNG for reproducibility.

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

The app runs at `http://localhost:5173` by default.

## Design

Light theme with white cards, purple accents, and factor-specific colors (orange for Momentum, green for Conversion, purple for Engagement). Typography pairs Outfit for UI text with JetBrains Mono for data values. All charts use consistent color coding tied to the factor they represent.

## License

MIT
