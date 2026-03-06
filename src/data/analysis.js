/*
 * Analysis Engine
 *
 * Provides factor decomposition, ablation-grounded explanations,
 * gap analysis, narrative generation, rank stability, and what-if simulation.
 *
 * The decomposition uses min-max normalization within each PLP to compute
 * factor signals, then proportionally allocates the LPO score above a base.
 * This mirrors the insight from ablation studies: removing a factor's features
 * reduces the score proportionally to that factor's signal strength.
 */

import { FACTORS, FACTOR_KEYS } from './dataset';

// ── Helpers ──────────────────────────────────────────────────────────────────

function minMaxNorm(value, min, max) {
  if (max === min) return 0.5;
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

function computeFeatureStats(products) {
  const stats = {};
  const sampleFeatures = products[0]?.features;
  if (!sampleFeatures) return stats;
  for (const key of Object.keys(sampleFeatures)) {
    const vals = products.map((p) => p.features[key]);
    stats[key] = {
      min: Math.min(...vals),
      max: Math.max(...vals),
      mean: vals.reduce((a, b) => a + b, 0) / vals.length,
      median: [...vals].sort((a, b) => a - b)[Math.floor(vals.length / 2)],
    };
  }
  return stats;
}

// ── Factor Decomposition ─────────────────────────────────────────────────────

function computeFactorSignal(product, factorKey, stats) {
  const factor = FACTORS[factorKey];
  let signal = 0;
  for (const feat of factor.features) {
    const s = stats[feat.key];
    const norm = minMaxNorm(product.features[feat.key], s.min, s.max);
    signal += norm * feat.weight;
  }
  return signal;
}

/**
 * Decomposes a product's LPO score into base + factor contributions.
 * Grounded in ablation study methodology: each factor's contribution
 * is proportional to its normalized signal strength.
 */
export function decomposeScore(product, products) {
  const stats = computeFeatureStats(products);

  const signals = {};
  let totalSignal = 0;
  for (const fk of FACTOR_KEYS) {
    signals[fk] = computeFactorSignal(product, fk, stats);
    totalSignal += signals[fk];
  }

  if (totalSignal === 0) {
    // Edge case: distribute evenly
    const even = +(product.lpoScore / FACTOR_KEYS.length).toFixed(2);
    return {
      contributions: { momentum: even, conversion: even, engagement: even },
      signals,
      totalScore: product.lpoScore,
    };
  }

  const contributions = {};
  for (const fk of FACTOR_KEYS) {
    contributions[fk] = +((product.lpoScore * signals[fk]) / totalSignal).toFixed(2);
  }

  return { contributions, signals, totalScore: product.lpoScore };
}

// ── Enriched Product ─────────────────────────────────────────────────────────

/**
 * Enriches a PLP's products with factor decomposition, stability, and labels.
 * Call once per PLP, results are cached.
 */
const enrichmentCache = new Map();

export function enrichPLP(plp) {
  if (enrichmentCache.has(plp.id)) return enrichmentCache.get(plp.id);

  const products = plp.products;
  const stats = computeFeatureStats(products);

  const enriched = products.map((p) => {
    const decomposition = decomposeScore(p, products);

    // Dominant factor
    const dominant = FACTOR_KEYS.reduce((a, b) =>
      decomposition.contributions[a] > decomposition.contributions[b] ? a : b,
    );

    // Factor percentiles (0-100) for radar/comparison
    const percentiles = {};
    for (const fk of FACTOR_KEYS) {
      const signal = decomposition.signals[fk];
      const allSignals = products
        .map((pp) => computeFactorSignal(pp, fk, stats))
        .sort((a, b) => a - b);
      const rank = allSignals.filter((s) => s <= signal).length;
      percentiles[fk] = Math.round((rank / allSignals.length) * 100);
    }

    // Feature vs. PLP average
    const featureComparisons = {};
    for (const key of Object.keys(p.features)) {
      const val = p.features[key];
      const s = stats[key];
      featureComparisons[key] = {
        value: val,
        mean: +s.mean.toFixed(4),
        pctOfMean: s.mean === 0 ? 0 : +((val / s.mean) * 100).toFixed(1),
        percentile: Math.round(
          minMaxNorm(val, s.min, s.max) * 100,
        ),
      };
    }

    return {
      ...p,
      decomposition,
      dominant,
      percentiles,
      featureComparisons,
    };
  });

  // Rank stability (based on score gap to neighbors)
  const scores = enriched.map((p) => p.lpoScore);
  const gaps = [];
  for (let i = 0; i < scores.length; i++) {
    const gapAbove = i > 0 ? scores[i - 1] - scores[i] : Infinity;
    const gapBelow = i < scores.length - 1 ? scores[i] - scores[i + 1] : Infinity;
    gaps.push(Math.min(gapAbove, gapBelow));
  }
  const finiteGaps = gaps.filter((g) => isFinite(g));
  const medianGap = [...finiteGaps].sort((a, b) => a - b)[Math.floor(finiteGaps.length / 2)] || 1;

  enriched.forEach((p, i) => {
    const minGap = gaps[i];
    p.rankStability = isFinite(minGap)
      ? Math.min(100, Math.round((minGap / medianGap) * 50))
      : 100;
    p.gapAbove = i > 0 ? +(scores[i - 1] - scores[i]).toFixed(2) : null;
    p.gapBelow = i < scores.length - 1 ? +(scores[i] - scores[i + 1]).toFixed(2) : null;
  });

  // PLP-level average percentiles (baseline for radar comparison)
  const avgPercentiles = {};
  for (const fk of FACTOR_KEYS) {
    const sum = enriched.reduce((acc, p) => acc + p.percentiles[fk], 0);
    avgPercentiles[fk] = Math.round(sum / enriched.length);
  }

  enrichmentCache.set(plp.id, { ...plp, products: enriched, stats, avgPercentiles });
  return enrichmentCache.get(plp.id);
}

// ── Score Gap Analysis ───────────────────────────────────────────────────────

export function analyzeGap(productA, productB) {
  const da = productA.decomposition;
  const db = productB.decomposition;
  const totalGap = +(productA.lpoScore - productB.lpoScore).toFixed(2);

  const factorGaps = {};
  let absSum = 0;
  for (const fk of FACTOR_KEYS) {
    factorGaps[fk] = +(da.contributions[fk] - db.contributions[fk]).toFixed(2);
    absSum += Math.abs(factorGaps[fk]);
  }

  // Primary differentiator
  const primary = FACTOR_KEYS.reduce((a, b) =>
    Math.abs(factorGaps[a]) > Math.abs(factorGaps[b]) ? a : b,
  );

  // Factor that B does better (if any)
  const bAdvantage = FACTOR_KEYS.find((fk) => factorGaps[fk] < -0.5) || null;

  return { totalGap, factorGaps, primary, bAdvantage };
}

// ── Narrative Generation ─────────────────────────────────────────────────────

function factorLabel(key) {
  return FACTORS[key].name;
}

function formatScore(n) {
  return Math.abs(n).toFixed(1);
}

function featureSummary(product, factorKey) {
  const factor = FACTORS[factorKey];
  const parts = [];
  for (const feat of factor.features.slice(0, 2)) {
    const val = product.features[feat.key];
    if (feat.unit === '%') {
      parts.push(`${feat.label} of ${(val * 100).toFixed(2)}%`);
    } else if (feat.unit === '/day') {
      parts.push(`${val.toFixed(1)} ${feat.label.toLowerCase()}`);
    } else if (val > 1000) {
      parts.push(`${(val / 1000).toFixed(1)}K ${feat.label.toLowerCase()}`);
    } else {
      parts.push(`${feat.label.toLowerCase()} at ${val > 0 && val < 1 ? val.toFixed(3) : val.toFixed(1)}`);
    }
  }
  return parts.join(' and ');
}

/**
 * Generates a business-friendly narrative for a single product's ranking.
 */
export function generateProductNarrative(product, plpProducts) {
  const d = product.decomposition;
  const dom = product.dominant;
  const contribs = d.contributions;

  const sortedFactors = [...FACTOR_KEYS].sort(
    (a, b) => contribs[b] - contribs[a],
  );
  const topFactor = sortedFactors[0];
  const secondFactor = sortedFactors[1];

  let text = `${product.name} holds position #${product.position}`;

  if (product.position <= 3) {
    text += ` near the top of this listing page`;
  } else if (product.position <= 10) {
    text += ` in the upper tier of this listing`;
  }

  text += `, with its ranking primarily driven by ${factorLabel(topFactor)}`;
  text += ` (contributing ${formatScore(contribs[topFactor])} points).`;

  // Top factor detail
  text += ` This reflects ${featureSummary(product, topFactor)}.`;

  // Second factor
  if (contribs[secondFactor] > contribs[topFactor] * 0.5) {
    text += ` ${factorLabel(secondFactor)} also plays a significant role (+${formatScore(contribs[secondFactor])} points)`;
    text += ` with ${featureSummary(product, secondFactor)}.`;
  } else {
    text += ` ${factorLabel(secondFactor)} provides a moderate additional lift of ${formatScore(contribs[secondFactor])} points.`;
  }

  // Stability insight
  if (product.rankStability < 25) {
    text += ` Note: this position is relatively volatile — small shifts in any factor could change its ranking.`;
  } else if (product.rankStability >= 75) {
    text += ` This position appears stable, with a clear score gap from neighboring products.`;
  }

  return text;
}

/**
 * Generates a comparative narrative explaining why Product A outranks Product B.
 */
export function generateComparisonNarrative(productA, productB) {
  const gap = analyzeGap(productA, productB);
  const higher = gap.totalGap >= 0 ? productA : productB;
  const lower = gap.totalGap >= 0 ? productB : productA;
  const absGap = Math.abs(gap.totalGap);
  const fg = gap.totalGap >= 0 ? gap.factorGaps : {};

  // Recompute if swapped
  const factorGaps =
    gap.totalGap >= 0
      ? gap.factorGaps
      : Object.fromEntries(FACTOR_KEYS.map((k) => [k, -gap.factorGaps[k]]));

  const sorted = [...FACTOR_KEYS].sort(
    (a, b) => Math.abs(factorGaps[b]) - Math.abs(factorGaps[a]),
  );
  const primary = sorted[0];

  let text = `${higher.name} (#${higher.position}) outranks ${lower.name} (#${lower.position}) by ${absGap.toFixed(1)} points. `;

  // Primary differentiator
  const primaryGap = factorGaps[primary];
  if (primaryGap > 0) {
    text += `The key differentiator is ${factorLabel(primary)} (+${formatScore(primaryGap)} points). `;
    text += `${higher.name} shows stronger ${featureSummary(higher, primary)}, `;
    text += `compared to ${lower.name}'s ${featureSummary(lower, primary)}. `;
  }

  // Where the lower product compensates
  const lowerAdvantage = FACTOR_KEYS.find((fk) => factorGaps[fk] < -0.5);
  if (lowerAdvantage) {
    text += `${lower.name} partially compensates with better ${factorLabel(lowerAdvantage)} `;
    text += `(+${formatScore(Math.abs(factorGaps[lowerAdvantage]))} point advantage), `;
    text += `but this is not enough to close the overall gap. `;
  } else {
    text += `${higher.name} leads across all factors, leaving little room for ${lower.name} to compensate. `;
  }

  // Actionable insight
  const biggestLowerWeakness = sorted[0];
  text += `To improve its ranking, ${lower.name} would most benefit from strengthening its ${factorLabel(biggestLowerWeakness)} signals.`;

  return text;
}

// ── What-If Simulation ───────────────────────────────────────────────────────

/**
 * Simulates what would happen to a product's ranking if factor contributions changed.
 * adjustments: { momentum: 1.2, conversion: 1.0, engagement: 0.8 } (multipliers)
 */
export function simulateWhatIf(product, adjustments, allProducts) {
  const d = product.decomposition;
  const newScore =
    d.contributions.momentum * (adjustments.momentum ?? 1) +
    d.contributions.conversion * (adjustments.conversion ?? 1) +
    d.contributions.engagement * (adjustments.engagement ?? 1);

  // Find new position
  const otherScores = allProducts
    .filter((p) => p.id !== product.id)
    .map((p) => ({ id: p.id, name: p.name, position: p.position, score: p.lpoScore }))
    .sort((a, b) => b.score - a.score);

  let newPosition = 1;
  for (const other of otherScores) {
    if (newScore < other.score) newPosition++;
    else break;
  }

  const positionDelta = product.position - newPosition;

  // Which products would be leapfrogged or passed by
  const leapfrogged = allProducts
    .filter((p) => p.position < product.position && p.lpoScore < newScore)
    .map((p) => p.name);
  const passedBy = allProducts
    .filter((p) => p.position > product.position && p.lpoScore > newScore)
    .map((p) => p.name);

  return {
    originalPosition: product.position,
    originalScore: product.lpoScore,
    newScore: +newScore.toFixed(2),
    newPosition,
    positionDelta,
    leapfrogged,
    passedBy,
  };
}

// ── Position Sensitivity ─────────────────────────────────────────────────────

/**
 * For each factor, compute the smallest % decrease that would cause
 * the product to lose at least one position.
 */
export function computeSensitivity(product, allProducts) {
  const nextBelow = allProducts.find((p) => p.position === product.position + 1);
  if (!nextBelow) return FACTOR_KEYS.map((fk) => ({ factor: fk, dropPct: null, label: 'Last position' }));

  const scoreToLose = product.lpoScore - nextBelow.lpoScore;
  const d = product.decomposition;

  return FACTOR_KEYS.map((fk) => {
    const contrib = d.contributions[fk];
    if (contrib <= 0) return { factor: fk, dropPct: null, label: 'No contribution' };
    const dropNeeded = scoreToLose / contrib;
    const dropPct = Math.min(100, Math.round(dropNeeded * 100));
    return { factor: fk, dropPct, label: `${dropPct}% decrease → drop 1 spot` };
  });
}

// ── PLP Summary Stats ────────────────────────────────────────────────────────

export function computePLPSummary(enrichedPlp) {
  const products = enrichedPlp.products;
  const n = products.length;

  const dominanceCounts = { momentum: 0, conversion: 0, engagement: 0 };
  let totalStability = 0;
  const scores = products.map((p) => p.lpoScore);

  products.forEach((p) => {
    dominanceCounts[p.dominant]++;
    totalStability += p.rankStability;
  });

  const dominantFactor = FACTOR_KEYS.reduce((a, b) =>
    dominanceCounts[a] > dominanceCounts[b] ? a : b,
  );

  return {
    productCount: n,
    scoreRange: { min: Math.min(...scores), max: Math.max(...scores) },
    avgScore: +(scores.reduce((a, b) => a + b, 0) / n).toFixed(1),
    avgStability: Math.round(totalStability / n),
    dominanceCounts,
    dominantFactor,
  };
}

// ── Feature formatting helpers ───────────────────────────────────────────────

export function formatFeatureValue(key, value) {
  if (['ctr', 'conversionRate', 'ctrBrand'].includes(key)) {
    return `${(value * 100).toFixed(2)}%`;
  }
  if (['clicksDaily', 'cartsDaily', 'purchasesDaily'].includes(key)) {
    return value.toFixed(1);
  }
  if (['trendingClicks', 'trendingPurchases', 'trendingCarts'].includes(key)) {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(3)}`;
  }
  if (value >= 10000) return `${(value / 1000).toFixed(1)}K`;
  if (Number.isInteger(value)) return value.toLocaleString();
  return value.toFixed(2);
}

export function featureTrendDirection(key, value) {
  if (['trendingClicks', 'trendingPurchases', 'trendingCarts'].includes(key)) {
    return value > 0.01 ? 'up' : value < -0.01 ? 'down' : 'flat';
  }
  return null;
}
