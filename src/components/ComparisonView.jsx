import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Equal,
  Repeat2,
  ChevronRight,
  MessageSquareText,
  GitCompareArrows,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend,
} from 'recharts';
import { plps, FACTORS, FACTOR_KEYS } from '../data/dataset';
import {
  enrichPLP,
  analyzeGap,
  formatFeatureValue,
} from '../data/analysis';

// ── Product Selector ─────────────────────────────────────────────────────────

function ProductSelector({ products, selectedId, onSelect, label }) {
  return (
    <div>
      <p className="label-caps mb-2">{label}</p>
      <select
        value={selectedId || ''}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 shadow-sm focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-200"
      >
        <option value="">Select a product...</option>
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            #{p.position} — {p.name} ({p.lpoScore.toFixed(1)})
          </option>
        ))}
      </select>
    </div>
  );
}

// ── Product Summary Card ─────────────────────────────────────────────────────

function ProductSummaryCard({ product, side }) {
  const d = product.decomposition;
  const borderColor = side === 'A' ? '#8B5CF6' : '#E8993E';

  return (
    <div
      className="card overflow-hidden"
      style={{ borderColor: `${borderColor}30` }}
    >
      <div className="h-1" style={{ backgroundColor: borderColor }} />
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <span
              className="mb-1 inline-block rounded-md px-2 py-0.5 text-2xs font-semibold"
              style={{ backgroundColor: `${borderColor}15`, color: borderColor }}
            >
              Product {side}
            </span>
            <h3 className="mt-1 font-display text-lg font-medium text-slate-800">
              {product.name}
            </h3>
            <p className="text-xs text-slate-400">{product.id}</p>
          </div>
          <div className="text-right">
            <p className="font-display text-3xl font-normal text-slate-800">
              #{product.position}
            </p>
            <p className="score-text text-sm text-slate-500">
              {product.lpoScore.toFixed(1)} pts
            </p>
          </div>
        </div>

        {/* Factor contributions */}
        <div className="mt-4 space-y-2">
          {FACTOR_KEYS.map((fk) => {
            const val = d.contributions[fk];
            const maxContrib = Math.max(...FACTOR_KEYS.map((k) => d.contributions[k]));
            const pct = maxContrib > 0 ? (val / maxContrib) * 100 : 0;
            return (
              <div key={fk}>
                <div className="flex justify-between text-xs">
                  <span style={{ color: FACTORS[fk].color }}>
                    {FACTORS[fk].name}
                  </span>
                  <span className="font-mono text-slate-600">
                    +{val.toFixed(1)}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: FACTORS[fk].color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Dominant factor badge */}
        <div className="mt-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-purple-700">
            {FACTORS[product.dominant].name}-led
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Gap Waterfall Chart ──────────────────────────────────────────────────────

function GapWaterfall({ gap }) {
  const data = FACTOR_KEYS.map((fk) => ({
    name: FACTORS[fk].name.split(' ')[0],
    value: +gap.factorGaps[fk].toFixed(1),
    fill: gap.factorGaps[fk] >= 0 ? FACTORS[fk].color : '#EF4444',
  }));

  return (
    <div>
      <h4 className="label-caps mb-3">Score Gap by Factor</h4>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barCategoryGap="30%">
          <XAxis
            dataKey="name"
            tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Outfit' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <ReferenceLine y={0} stroke="#E2E8F0" />
          <Tooltip
            contentStyle={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              color: '#1E293B',
              fontSize: 12,
              fontFamily: 'Outfit',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            }}
            formatter={(v) => [
              `${v > 0 ? '+' : ''}${v.toFixed(1)} pts (Product A ${v >= 0 ? 'leads' : 'trails'})`,
              '',
            ]}
          />
          <Bar dataKey="value" radius={[4, 4, 4, 4]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Overlay Radar ────────────────────────────────────────────────────────────

function ComparisonRadar({ productA, productB }) {
  const data = FACTOR_KEYS.map((fk) => ({
    factor: FACTORS[fk].name.split(' ')[0],
    A: productA.percentiles[fk],
    B: productB.percentiles[fk],
  }));

  return (
    <div>
      <h4 className="label-caps mb-3">Factor Profile Overlay</h4>
      <ResponsiveContainer width="100%" height={240}>
        <RadarChart data={data} outerRadius="70%">
          <PolarGrid stroke="#E2E8F0" />
          <PolarAngleAxis
            dataKey="factor"
            tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Outfit' }}
          />
          <Radar
            name={productA.name}
            dataKey="A"
            stroke="#8B5CF6"
            fill="#8B5CF6"
            fillOpacity={0.12}
            strokeWidth={2}
          />
          <Radar
            name={productB.name}
            dataKey="B"
            stroke="#E8993E"
            fill="#E8993E"
            fillOpacity={0.12}
            strokeWidth={2}
          />
          <Legend
            wrapperStyle={{ fontSize: 11, fontFamily: 'Outfit', color: '#64748B' }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Feature Comparison Table ─────────────────────────────────────────────────

function FeatureComparison({ productA, productB }) {
  return (
    <div>
      <h4 className="label-caps mb-3">Feature-by-Feature Breakdown</h4>
      <div className="max-h-80 overflow-y-auto rounded-lg border border-slate-200">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-slate-50">
            <tr className="border-b border-slate-200">
              <th className="px-3 py-2 text-left font-medium text-slate-500">
                Factor
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-500">
                Feature
              </th>
              <th className="px-3 py-2 text-right font-medium text-purple-600">
                {productA.name.split(' ').slice(0, 2).join(' ')}
              </th>
              <th className="px-3 py-2 text-right font-medium text-factor-momentum">
                {productB.name.split(' ').slice(0, 2).join(' ')}
              </th>
              <th className="px-3 py-2 text-right font-medium text-slate-500">
                Diff
              </th>
            </tr>
          </thead>
          <tbody>
            {FACTOR_KEYS.map((fk) =>
              FACTORS[fk].features.map((feat, fi) => {
                const valA = productA.features[feat.key];
                const valB = productB.features[feat.key];
                const diff = valA - valB;
                return (
                  <tr
                    key={feat.key}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    {fi === 0 ? (
                      <td
                        rowSpan={FACTORS[fk].features.length}
                        className="px-3 py-2 font-medium"
                        style={{ color: FACTORS[fk].color }}
                      >
                        {FACTORS[fk].name.split(' ')[0]}
                      </td>
                    ) : null}
                    <td className="px-3 py-2 text-slate-600">{feat.label}</td>
                    <td className="px-3 py-2 text-right font-mono text-slate-700">
                      {formatFeatureValue(feat.key, valA)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-700">
                      {formatFeatureValue(feat.key, valB)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <span
                        className={`font-mono ${
                          diff > 0
                            ? 'text-factor-conversion'
                            : diff < 0
                              ? 'text-coral'
                              : 'text-slate-400'
                        }`}
                      >
                        {diff > 0 ? '+' : ''}
                        {formatFeatureValue(feat.key, diff)}
                      </span>
                    </td>
                  </tr>
                );
              }),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Ranking Insights ─────────────────────────────────────────────────────────

function RankingInsights({ productA, productB, gap }) {
  const higher = gap.totalGap >= 0 ? productA : productB;
  const lower = gap.totalGap >= 0 ? productB : productA;
  const factorGaps = gap.totalGap >= 0
    ? gap.factorGaps
    : Object.fromEntries(FACTOR_KEYS.map((k) => [k, -gap.factorGaps[k]]));

  const sorted = [...FACTOR_KEYS].sort(
    (a, b) => Math.abs(factorGaps[b]) - Math.abs(factorGaps[a]),
  );
  const primary = sorted[0];
  const lowerAdvantage = FACTOR_KEYS.find((fk) => factorGaps[fk] < -0.5);

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-purple-50/50 px-5 py-3">
        <MessageSquareText size={15} className="text-purple-600" />
        <h4 className="text-sm font-medium text-slate-800">Key Insights</h4>
      </div>
      <div className="p-5 space-y-4">
        {/* Main takeaway */}
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100">
            <ArrowUp size={13} className="text-purple-700" />
          </div>
          <p className="text-sm text-slate-700">
            <span className="font-medium text-slate-800">{higher.name}</span> ranks{' '}
            <span className="font-mono font-medium text-purple-600">
              {Math.abs(higher.position - lower.position)}
            </span>{' '}
            {Math.abs(higher.position - lower.position) === 1 ? 'position' : 'positions'} higher,
            driven primarily by stronger{' '}
            <span className="font-medium" style={{ color: FACTORS[primary].color }}>
              {FACTORS[primary].name}
            </span>{' '}
            <span className="font-mono text-xs text-slate-400">
              (+{Math.abs(factorGaps[primary]).toFixed(1)} pts)
            </span>
          </p>
        </div>

        {/* Where the lower product compensates */}
        {lowerAdvantage && (
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-50">
              <Equal size={13} className="text-amber-600" />
            </div>
            <p className="text-sm text-slate-700">
              <span className="font-medium text-slate-800">{lower.name}</span> compensates with better{' '}
              <span className="font-medium" style={{ color: FACTORS[lowerAdvantage].color }}>
                {FACTORS[lowerAdvantage].name}
              </span>{' '}
              <span className="font-mono text-xs text-slate-400">
                (+{Math.abs(factorGaps[lowerAdvantage]).toFixed(1)} pts advantage)
              </span>
              , but not enough to close the gap.
            </p>
          </div>
        )}

        {/* Actionable recommendation */}
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50">
            <ChevronRight size={13} className="text-emerald-600" />
          </div>
          <p className="text-sm text-slate-700">
            To close the gap, <span className="font-medium text-slate-800">{lower.name}</span> would
            benefit most from improving its{' '}
            <span className="font-medium" style={{ color: FACTORS[primary].color }}>
              {FACTORS[primary].name}
            </span>{' '}
            signals.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Comparison Narrative ─────────────────────────────────────────────────────

function ComparisonNarrative({ productA, productB, gap }) {
  const higher = gap.totalGap >= 0 ? productA : productB;
  const lower = gap.totalGap >= 0 ? productB : productA;
  const absGap = Math.abs(gap.totalGap);
  const posDiff = Math.abs(productA.position - productB.position);

  const factorGaps = gap.totalGap >= 0
    ? gap.factorGaps
    : Object.fromEntries(FACTOR_KEYS.map((k) => [k, -gap.factorGaps[k]]));

  const sorted = [...FACTOR_KEYS].sort(
    (a, b) => Math.abs(factorGaps[b]) - Math.abs(factorGaps[a]),
  );
  const primary = sorted[0];
  const lowerAdvantage = FACTOR_KEYS.find((fk) => factorGaps[fk] < -0.5);

  // Build concise sentences
  const lead = `${higher.name} ranks ${posDiff} ${posDiff === 1 ? 'position' : 'positions'} higher with a ${absGap.toFixed(1)}-point score advantage, mainly thanks to stronger ${FACTORS[primary].name} signals.`;

  const counterbalance = lowerAdvantage
    ? ` ${lower.name} partially offsets this with better ${FACTORS[lowerAdvantage].name}, but it's not enough to close the gap.`
    : ` ${higher.name} leads across all three factors.`;

  const action = ` Improving ${FACTORS[primary].name.toLowerCase()} metrics would be the most effective way for ${lower.name} to climb.`;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/50 px-5 py-3">
        <MessageSquareText size={15} className="text-slate-500" />
        <h4 className="text-sm font-medium text-slate-800">Summary</h4>
      </div>
      <div className="px-5 py-4">
        <p className="text-sm leading-relaxed text-slate-600">
          {lead}
          {counterbalance}
          {action}
        </p>
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────

export default function ComparisonView({
  selectedPLP,
  onSelectPLP,
  initialA,
  initialB,
}) {
  const [idA, setIdA] = useState(initialA || '');
  const [idB, setIdB] = useState(initialB || '');

  const plp = useMemo(
    () => plps.find((p) => p.id === selectedPLP) || plps[0],
    [selectedPLP],
  );
  const enriched = useMemo(() => enrichPLP(plp), [plp]);
  const products = enriched.products;

  const productA = products.find((p) => p.id === idA);
  const productB = products.find((p) => p.id === idB);
  const bothSelected = productA && productB;

  const gap = useMemo(
    () => (bothSelected ? analyzeGap(productA, productB) : null),
    [productA, productB, bothSelected],
  );

  const handleSwap = () => {
    setIdA(idB);
    setIdB(idA);
  };

  return (
    <div className="p-8">
      {/* Header */}
      <h2 className="font-display text-3xl font-normal tracking-tight text-slate-800">
        Compare Products
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Select two products to understand the score gap and what drives their
        ranking difference.
      </p>

      {/* Controls */}
      <div className="mt-6 flex flex-wrap items-end gap-4">
        <div className="w-64">
          <select
            value={plp.id}
            onChange={(e) => {
              onSelectPLP(e.target.value);
              setIdA('');
              setIdB('');
            }}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-200"
          >
            {plps.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="w-72">
          <ProductSelector
            products={products}
            selectedId={idA}
            onSelect={setIdA}
            label="Product A"
          />
        </div>
        <button
          onClick={handleSwap}
          disabled={!bothSelected}
          className="btn-ghost mb-0.5"
          title="Swap products"
        >
          <Repeat2 size={16} />
        </button>
        <div className="w-72">
          <ProductSelector
            products={products}
            selectedId={idB}
            onSelect={setIdB}
            label="Product B"
          />
        </div>
      </div>

      {/* Comparison content */}
      {bothSelected && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-8 space-y-6"
        >
          {/* Summary cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-7">
            <div className="md:col-span-3">
              <ProductSummaryCard product={productA} side="A" />
            </div>

            {/* Gap indicator */}
            <div className="flex items-center justify-center md:col-span-1">
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm">
                  <span className="score-text text-lg text-slate-800">
                    {gap.totalGap > 0 ? '+' : ''}
                    {gap.totalGap.toFixed(1)}
                  </span>
                </div>
                <p className="text-2xs text-slate-400">Score Gap</p>
                <div className="flex items-center gap-1 text-xs">
                  {gap.totalGap > 0 ? (
                    <ArrowUp size={12} className="text-factor-conversion" />
                  ) : gap.totalGap < 0 ? (
                    <ArrowDown size={12} className="text-coral" />
                  ) : (
                    <Equal size={12} className="text-slate-400" />
                  )}
                  <span className="text-slate-600">
                    {Math.abs(productA.position - productB.position)} positions
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-3">
              <ProductSummaryCard product={productB} side="B" />
            </div>
          </div>

          {/* Analysis section */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-5">
              <GapWaterfall gap={gap} />
              <p className="mt-3 text-xs text-slate-400">
                Positive values = Product A leads. Negative = Product B leads.
              </p>
            </div>
            <div className="card p-5">
              <ComparisonRadar productA={productA} productB={productB} />
            </div>
          </div>

          {/* Key Insights + Narrative */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RankingInsights productA={productA} productB={productB} gap={gap} />
            <ComparisonNarrative productA={productA} productB={productB} gap={gap} />
          </div>

          {/* Feature table */}
          <div className="card p-5">
            <FeatureComparison productA={productA} productB={productB} />
          </div>
        </motion.div>
      )}

      {/* Empty state */}
      {!bothSelected && (
        <div className="mt-20 text-center">
          <GitCompareArrows size={48} className="mx-auto text-slate-300" />
          <p className="mt-4 text-sm text-slate-400">
            Select two products above to see a detailed comparison.
          </p>
        </div>
      )}
    </div>
  );
}
