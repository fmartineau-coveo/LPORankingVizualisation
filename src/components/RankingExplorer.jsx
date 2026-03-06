import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Shield,
  ShieldAlert,
  GitCompareArrows,
  Info,
  TrendingUp,
  TrendingDown,
  Minus,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  X,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend,
} from 'recharts';
import { plps, FACTORS, FACTOR_KEYS } from '../data/dataset';
import {
  enrichPLP,
  generateProductNarrative,
  computeSensitivity,
  formatFeatureValue,
  featureTrendDirection,
} from '../data/analysis';

// ── Helpers ──────────────────────────────────────────────────────────────────

function StabilityBadge({ value }) {
  if (value >= 60) return <Shield size={14} className="text-factor-conversion" />;
  if (value >= 30) return <Shield size={14} className="text-factor-momentum" />;
  return <ShieldAlert size={14} className="text-coral" />;
}

function FactorMiniBar({ contributions, total }) {
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
      {FACTOR_KEYS.map((fk) => {
        const pct = total > 0 ? (contributions[fk] / total) * 100 : 33;
        return (
          <div
            key={fk}
            style={{ width: `${pct}%`, backgroundColor: FACTORS[fk].color }}
            className="transition-all duration-300"
          />
        );
      })}
    </div>
  );
}

function TrendIcon({ direction }) {
  if (direction === 'up') return <TrendingUp size={11} className="text-factor-conversion" />;
  if (direction === 'down') return <TrendingDown size={11} className="text-coral" />;
  return <Minus size={10} className="text-slate-400" />;
}

// ── Waterfall-style factor chart ─────────────────────────────────────────────

function FactorWaterfall({ decomposition }) {
  const { contributions } = decomposition;
  const data = FACTOR_KEYS.map((fk) => ({
    name: FACTORS[fk].name.split(' ')[0],
    value: +contributions[fk].toFixed(1),
    fill: FACTORS[fk].color,
  }));

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} barCategoryGap="25%">
        <XAxis
          dataKey="name"
          tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Outfit' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis hide />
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
          formatter={(v) => [`${v.toFixed(1)} pts`, '']}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Factor Radar ─────────────────────────────────────────────────────────────

function FactorRadar({ percentiles, avgPercentiles }) {
  const data = FACTOR_KEYS.map((fk) => ({
    factor: FACTORS[fk].name.split(' ')[0],
    product: percentiles[fk],
    average: avgPercentiles?.[fk] ?? 50,
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <RadarChart data={data} outerRadius="70%">
        <PolarGrid stroke="#E2E8F0" />
        <PolarAngleAxis
          dataKey="factor"
          tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Outfit' }}
        />
        <Radar
          name="PLP Average"
          dataKey="average"
          stroke="#94A3B8"
          fill="#94A3B8"
          fillOpacity={0.08}
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
        <Radar
          name="This Product"
          dataKey="product"
          stroke="#8B5CF6"
          fill="#8B5CF6"
          fillOpacity={0.15}
          strokeWidth={2}
        />
        <Legend
          wrapperStyle={{ fontSize: 10, fontFamily: 'Outfit', color: '#64748B' }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}

// ── Expanded Product Detail ──────────────────────────────────────────────────

function ProductDetail({ product, allProducts, avgPercentiles, onCompare }) {
  const narrative = useMemo(
    () => generateProductNarrative(product, allProducts),
    [product, allProducts],
  );
  const sensitivity = useMemo(
    () => computeSensitivity(product, allProducts),
    [product, allProducts],
  );

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden"
    >
      <div className="border-t border-slate-100 bg-purple-50/30 px-6 py-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left: Factor breakdown chart */}
          <div>
            <h4 className="label-caps mb-3">Score Decomposition</h4>
            <FactorWaterfall decomposition={product.decomposition} />
            <p className="mt-1 text-center font-mono text-xs text-slate-400">
              Total:{' '}
              <span className="text-slate-800 font-medium">
                {product.lpoScore.toFixed(1)}
              </span>
            </p>
          </div>

          {/* Center: Factor Radar + Sensitivity */}
          <div>
            <h4 className="label-caps mb-3">Factor Profile (Percentile)</h4>
            <FactorRadar percentiles={product.percentiles} avgPercentiles={avgPercentiles} />
            <div className="mt-3">
              <h4 className="label-caps mb-2">Position Sensitivity</h4>
              <div className="space-y-1.5">
                {sensitivity.map((s) => (
                  <div
                    key={s.factor}
                    className="flex items-center justify-between text-xs"
                  >
                    <span style={{ color: FACTORS[s.factor].color }}>
                      {FACTORS[s.factor].name.split(' ')[0]}
                    </span>
                    <span className="text-slate-500">
                      {s.dropPct !== null ? (
                        <>
                          <span className="font-mono text-coral">{s.dropPct}%</span>{' '}
                          drop → lose 1 spot
                        </>
                      ) : (
                        s.label
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Narrative + Features */}
          <div>
            <h4 className="label-caps mb-3">Ranking Narrative</h4>
            <p className="text-sm leading-relaxed text-slate-600">
              {narrative}
            </p>

            <div className="mt-4">
              <h4 className="label-caps mb-2">Feature Highlights</h4>
              <div className="space-y-1">
                {FACTOR_KEYS.map((fk) =>
                  FACTORS[fk].features.slice(0, 2).map((feat) => {
                    const comp = product.featureComparisons[feat.key];
                    const trend = featureTrendDirection(
                      feat.key,
                      product.features[feat.key],
                    );
                    return (
                      <div
                        key={feat.key}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-slate-500">{feat.label}</span>
                        <span className="flex items-center gap-1.5">
                          <span className="font-mono text-slate-700">
                            {formatFeatureValue(
                              feat.key,
                              product.features[feat.key],
                            )}
                          </span>
                          {trend && <TrendIcon direction={trend} />}
                          <span
                            className={`text-2xs ${
                              comp.pctOfMean >= 120
                                ? 'text-factor-conversion'
                                : comp.pctOfMean <= 80
                                  ? 'text-coral'
                                  : 'text-slate-400'
                            }`}
                          >
                            {comp.pctOfMean >= 100 ? '+' : ''}
                            {(comp.pctOfMean - 100).toFixed(0)}% vs avg
                          </span>
                        </span>
                      </div>
                    );
                  }),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ── Main Table Row ───────────────────────────────────────────────────────────

function ProductRow({
  product,
  allProducts,
  avgPercentiles,
  isExpanded,
  isSelected,
  onToggle,
  onToggleSelect,
  onCompare,
}) {
  const d = product.decomposition;
  const totalContrib =
    d.contributions.momentum + d.contributions.conversion + d.contributions.engagement;

  return (
    <div className={`border-b border-slate-100 transition-colors ${isExpanded ? 'bg-purple-50/40' : 'hover:bg-slate-50'}`}>
      <div
        className="flex cursor-pointer items-center gap-4 px-6 py-3"
        onClick={onToggle}
      >
        {/* Selection checkbox */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleSelect();
          }}
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-all ${
            isSelected
              ? 'border-purple-600 bg-purple-600 text-white'
              : 'border-slate-300 text-transparent hover:border-purple-400'
          }`}
        >
          {isSelected && <span className="text-xs">✓</span>}
        </button>

        {/* Position */}
        <div className="w-10 shrink-0">
          <span className="font-display text-xl font-medium text-slate-800">
            {product.position}
          </span>
        </div>

        {/* Product name + dominant factor */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-800">
            {product.name}
          </p>
          <div className="mt-0.5 flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-purple-700"
            >
              {FACTORS[product.dominant].name.split(' ')[0]}-led
            </span>
            <span className="text-2xs text-slate-400">{product.id}</span>
          </div>
        </div>

        {/* LPO Score */}
        <div className="w-20 shrink-0 text-right">
          <p className="score-text text-sm text-slate-800">
            {product.lpoScore.toFixed(1)}
          </p>
          <p className="text-2xs text-slate-400">LPO Score</p>
        </div>

        {/* Factor bars */}
        <div className="hidden w-40 shrink-0 sm:block">
          <FactorMiniBar contributions={d.contributions} total={totalContrib} />
          <div className="mt-1 flex justify-between text-2xs text-slate-400">
            <span>{d.contributions.momentum.toFixed(0)}</span>
            <span>{d.contributions.conversion.toFixed(0)}</span>
            <span>{d.contributions.engagement.toFixed(0)}</span>
          </div>
        </div>

        {/* Stability */}
        <div className="hidden w-16 shrink-0 items-center justify-center gap-1 lg:flex">
          <StabilityBadge value={product.rankStability} />
          <span className="font-mono text-xs text-slate-400">
            {product.rankStability}
          </span>
        </div>

        {/* Gap */}
        <div className="hidden w-14 shrink-0 text-right xl:block">
          {product.gapAbove !== null ? (
            <span className="font-mono text-xs text-slate-400">
              -{product.gapAbove.toFixed(1)}
            </span>
          ) : (
            <span className="text-xs text-factor-momentum">Top</span>
          )}
        </div>

        {/* Chevron */}
        <div className="w-5 shrink-0 text-slate-400">
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <ProductDetail
            product={product}
            allProducts={allProducts}
            avgPercentiles={avgPercentiles}
            onCompare={onCompare}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────

export default function RankingExplorer({
  selectedPLP,
  onSelectPLP,
  onCompare,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  const plp = useMemo(
    () => plps.find((p) => p.id === selectedPLP) || plps[0],
    [selectedPLP],
  );
  const enriched = useMemo(() => enrichPLP(plp), [plp]);

  const handleToggleExpand = useCallback(
    (id) => setExpandedId((prev) => (prev === id ? null : id)),
    [],
  );

  const handleToggleSelect = useCallback((id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }, []);

  const canCompare = selectedIds.length === 2;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-normal tracking-tight text-slate-800">
            Ranking Explorer
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Understand why each product holds its position. Click a row to see
            the full factor breakdown.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* PLP Selector */}
          <select
            value={plp.id}
            onChange={(e) => {
              onSelectPLP(e.target.value);
              setExpandedId(null);
              setSelectedIds([]);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-200"
          >
            {plps.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {/* Compare button */}
          <button
            disabled={!canCompare}
            onClick={() => {
              if (canCompare) onCompare(selectedIds[0], selectedIds[1]);
            }}
            className={`btn ${
              canCompare
                ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-sm'
                : 'cursor-not-allowed bg-slate-100 text-slate-400'
            }`}
          >
            <GitCompareArrows size={15} />
            {canCompare ? 'Compare Selected' : 'Select 2 to Compare'}
          </button>
        </div>
      </div>

      {/* Selection indicator */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-4 flex items-center gap-2"
          >
            {selectedIds.map((id) => {
              const p = enriched.products.find((pp) => pp.id === id);
              return (
                <span
                  key={id}
                  className="flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs text-purple-700"
                >
                  #{p?.position} {p?.name}
                  <button
                    onClick={() => handleToggleSelect(id)}
                    className="ml-0.5 hover:text-purple-900"
                  >
                    <X size={12} />
                  </button>
                </span>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table header */}
      <div className="mt-6 rounded-t-xl border border-b-0 border-slate-200 bg-slate-50">
        <div className="flex items-center gap-4 px-6 py-3 text-2xs">
          <div className="w-5 shrink-0" />
          <div className="w-10 shrink-0 label-caps">Rank</div>
          <div className="min-w-0 flex-1 label-caps">Product</div>
          <div className="w-20 shrink-0 text-right label-caps">Score</div>
          <div className="hidden w-40 shrink-0 sm:block">
            <div className="flex justify-between label-caps">
              <span className="text-factor-momentum">Mom.</span>
              <span className="text-factor-conversion">Conv.</span>
              <span className="text-factor-engagement">Eng.</span>
            </div>
          </div>
          <div className="hidden w-16 shrink-0 text-center label-caps lg:block">
            Stability
          </div>
          <div className="hidden w-14 shrink-0 text-right label-caps xl:block">
            Gap ↑
          </div>
          <div className="w-5 shrink-0" />
        </div>
      </div>

      {/* Table body */}
      <div className="rounded-b-xl border border-slate-200 bg-white">
        {enriched.products.map((product) => (
          <ProductRow
            key={product.id}
            product={product}
            allProducts={enriched.products}
            avgPercentiles={enriched.avgPercentiles}
            isExpanded={expandedId === product.id}
            isSelected={selectedIds.includes(product.id)}
            onToggle={() => handleToggleExpand(product.id)}
            onToggleSelect={() => handleToggleSelect(product.id)}
            onCompare={onCompare}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4 text-2xs text-slate-400">
        <span className="flex items-center gap-1">
          <Info size={11} /> Click a row to expand its factor breakdown
        </span>
        <span className="flex items-center gap-1">
          <Shield size={11} className="text-factor-conversion" /> Stability:
          how secure this position is relative to neighbors
        </span>
        <span className="flex items-center gap-1">
          Gap ↑ = score difference to the product ranked directly above
        </span>
      </div>
    </div>
  );
}
