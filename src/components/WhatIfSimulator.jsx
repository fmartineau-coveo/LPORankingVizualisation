import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SlidersHorizontal,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Minus,
  RotateCcw,
  Zap,
  ChevronsUp,
  ChevronsDown,
} from 'lucide-react';
import { plps, FACTORS, FACTOR_KEYS } from '../data/dataset';
import { enrichPLP, simulateWhatIf } from '../data/analysis';

// ── Factor Slider ────────────────────────────────────────────────────────────

function FactorSlider({ factorKey, value, onChange }) {
  const factor = FACTORS[factorKey];
  const pctLabel = Math.round((value - 1) * 100);
  const isChanged = Math.abs(value - 1) > 0.01;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: factor.color }}
          />
          <span className="text-sm font-medium text-slate-700">
            {factor.name}
          </span>
        </div>
        <span
          className={`font-mono text-sm font-medium ${
            pctLabel > 0
              ? 'text-factor-conversion'
              : pctLabel < 0
                ? 'text-coral'
                : 'text-slate-400'
          }`}
        >
          {pctLabel > 0 ? '+' : ''}
          {pctLabel}%
        </span>
      </div>

      <input
        type="range"
        min={0.5}
        max={1.5}
        step={0.01}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="mt-3 w-full"
        style={{
          background: `linear-gradient(to right,
            ${factor.color}30 0%,
            ${factor.color} ${((value - 0.5) / 1) * 100}%,
            #E2E8F0 ${((value - 0.5) / 1) * 100}%,
            #E2E8F0 100%)`,
          height: '4px',
          borderRadius: '2px',
          appearance: 'none',
          outline: 'none',
        }}
      />
      <div className="mt-1 flex justify-between text-2xs text-slate-400">
        <span>-50%</span>
        <span>baseline</span>
        <span>+50%</span>
      </div>
    </div>
  );
}

// ── Position Change Indicator ────────────────────────────────────────────────

function PositionDelta({ delta, from, to }) {
  if (delta === 0) {
    return (
      <div className="flex items-center gap-2 text-slate-400">
        <Minus size={20} />
        <span className="text-sm">No position change</span>
      </div>
    );
  }

  const improved = delta > 0;
  return (
    <div
      className={`flex items-center gap-2 ${
        improved ? 'text-factor-conversion' : 'text-coral'
      }`}
    >
      {improved ? <ChevronsUp size={24} /> : <ChevronsDown size={24} />}
      <div>
        <span className="font-display text-3xl font-medium">
          {improved ? '+' : ''}
          {delta}
        </span>
        <span className="ml-1 text-sm">
          {Math.abs(delta) === 1 ? 'position' : 'positions'}
        </span>
      </div>
    </div>
  );
}

// ── Ranking Preview ──────────────────────────────────────────────────────────

function RankingPreview({ product, result, allProducts }) {
  const windowSize = 3;
  const newPos = result.newPosition;
  const start = Math.max(1, newPos - windowSize);
  const end = Math.min(allProducts.length, newPos + windowSize);

  const nearby = allProducts
    .filter((p) => p.position >= start && p.position <= end)
    .map((p) => ({
      ...p,
      isTarget: p.id === product.id,
      displayScore: p.id === product.id ? result.newScore : p.lpoScore,
      displayPosition:
        p.id === product.id
          ? newPos
          : p.position < product.position && p.lpoScore < result.newScore
            ? p.position + 1
            : p.position > product.position && p.lpoScore > result.newScore
              ? p.position - 1
              : p.position,
    }))
    .sort((a, b) => b.displayScore - a.displayScore);

  return (
    <div className="space-y-1">
      {nearby.map((p) => (
        <motion.div
          key={p.id}
          layout
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
            p.isTarget
              ? 'border border-purple-200 bg-purple-50'
              : 'bg-slate-50'
          }`}
        >
          <span
            className={`w-8 font-display text-lg ${
              p.isTarget ? 'text-purple-600' : 'text-slate-400'
            }`}
          >
            {p.displayPosition}
          </span>
          <span
            className={`flex-1 truncate ${
              p.isTarget ? 'font-medium text-slate-800' : 'text-slate-600'
            }`}
          >
            {p.name}
          </span>
          <span
            className={`font-mono text-xs ${
              p.isTarget ? 'text-purple-600' : 'text-slate-400'
            }`}
          >
            {p.displayScore.toFixed(1)}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────

export default function WhatIfSimulator({ selectedPLP, onSelectPLP }) {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [adjustments, setAdjustments] = useState({
    momentum: 1,
    conversion: 1,
    engagement: 1,
  });

  const plp = useMemo(
    () => plps.find((p) => p.id === selectedPLP) || plps[0],
    [selectedPLP],
  );
  const enriched = useMemo(() => enrichPLP(plp), [plp]);
  const products = enriched.products;
  const product = products.find((p) => p.id === selectedProductId);

  const result = useMemo(() => {
    if (!product) return null;
    return simulateWhatIf(product, adjustments, products);
  }, [product, adjustments, products]);

  const isModified = FACTOR_KEYS.some(
    (fk) => Math.abs(adjustments[fk] - 1) > 0.01,
  );

  const handleReset = () => {
    setAdjustments({ momentum: 1, conversion: 1, engagement: 1 });
  };

  return (
    <div className="p-8">
      {/* Header */}
      <h2 className="font-display text-3xl font-normal tracking-tight text-slate-800">
        What-If Simulator
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Explore how changes in factor strength would affect a product's ranking
        position.
      </p>

      {/* Controls */}
      <div className="mt-6 flex flex-wrap items-end gap-4">
        <div className="w-64">
          <p className="label-caps mb-2">Listing Page</p>
          <select
            value={plp.id}
            onChange={(e) => {
              onSelectPLP(e.target.value);
              setSelectedProductId('');
              handleReset();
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
        <div className="w-80">
          <p className="label-caps mb-2">Product</p>
          <select
            value={selectedProductId}
            onChange={(e) => {
              setSelectedProductId(e.target.value);
              handleReset();
            }}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-200"
          >
            <option value="">Select a product...</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                #{p.position} — {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {product && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-5"
        >
          {/* Left: Sliders */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="section-title">Factor Adjustments</h3>
              {isModified && (
                <button
                  onClick={handleReset}
                  className="btn-ghost text-xs"
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Adjust the sliders to simulate changes to each factor's
              contribution.
            </p>

            <div className="mt-4 space-y-3">
              {FACTOR_KEYS.map((fk) => (
                <FactorSlider
                  key={fk}
                  factorKey={fk}
                  value={adjustments[fk]}
                  onChange={(val) =>
                    setAdjustments((prev) => ({ ...prev, [fk]: val }))
                  }
                />
              ))}
            </div>

            {/* Current decomposition info */}
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h4 className="label-caps mb-2">Current Factor Contributions</h4>
              <div className="space-y-1.5">
                {FACTOR_KEYS.map((fk) => {
                  const orig = product.decomposition.contributions[fk];
                  const adjusted = orig * adjustments[fk];
                  return (
                    <div
                      key={fk}
                      className="flex items-center justify-between text-xs"
                    >
                      <span style={{ color: FACTORS[fk].color }}>
                        {FACTORS[fk].name}
                      </span>
                      <span className="font-mono">
                        <span className="text-slate-500">
                          {orig.toFixed(1)}
                        </span>
                        {Math.abs(adjustments[fk] - 1) > 0.01 && (
                          <>
                            <span className="mx-1 text-slate-400">→</span>
                            <span
                              className={
                                adjusted > orig
                                  ? 'text-factor-conversion'
                                  : adjusted < orig
                                    ? 'text-coral'
                                    : 'text-slate-400'
                              }
                            >
                              {adjusted.toFixed(1)}
                            </span>
                          </>
                        )}
                      </span>
                    </div>
                  );
                })}
                <div className="mt-2 border-t border-slate-200 pt-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-700">Predicted Score</span>
                    <span className="font-mono text-slate-800">
                      {result ? result.newScore.toFixed(1) : product.lpoScore.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Results */}
          <div className="lg:col-span-3">
            <div className="card overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50 px-5 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-medium text-slate-800">
                      {product.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Currently ranked #{product.position} with{' '}
                      {product.lpoScore.toFixed(1)} points
                    </p>
                  </div>
                  {result && (
                    <PositionDelta
                      delta={result.positionDelta}
                      from={result.originalPosition}
                      to={result.newPosition}
                    />
                  )}
                </div>
              </div>

              <div className="p-5">
                {result && isModified ? (
                  <div className="space-y-5">
                    {/* Score change */}
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="label-caps mb-1">Current</p>
                        <p className="font-display text-2xl text-slate-700">
                          #{result.originalPosition}
                        </p>
                        <p className="font-mono text-xs text-slate-400">
                          {result.originalScore.toFixed(1)} pts
                        </p>
                      </div>
                      <ArrowRight size={20} className="text-slate-300" />
                      <div className="text-center">
                        <p className="label-caps mb-1">Predicted</p>
                        <p className="font-display text-2xl text-purple-600">
                          #{result.newPosition}
                        </p>
                        <p className="font-mono text-xs text-purple-600">
                          {result.newScore.toFixed(1)} pts
                        </p>
                      </div>
                    </div>

                    {/* Leapfrog / Passed by */}
                    {result.leapfrogged.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-factor-conversion">
                          <ChevronsUp
                            size={13}
                            className="mr-1 inline-block"
                          />
                          Would leapfrog:
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {result.leapfrogged.map((name) => (
                            <span
                              key={name}
                              className="rounded-full bg-factor-conversion-bg px-2.5 py-0.5 text-2xs text-factor-conversion"
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {result.passedBy.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-coral">
                          <ChevronsDown
                            size={13}
                            className="mr-1 inline-block"
                          />
                          Would be passed by:
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {result.passedBy.map((name) => (
                            <span
                              key={name}
                              className="rounded-full bg-red-50 px-2.5 py-0.5 text-2xs text-coral"
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Ranking preview */}
                    <div>
                      <h4 className="label-caps mb-2">Predicted Ranking (nearby)</h4>
                      <RankingPreview
                        product={product}
                        result={result}
                        allProducts={products}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <SlidersHorizontal
                      size={36}
                      className="mx-auto text-slate-300"
                    />
                    <p className="mt-3 text-sm text-slate-400">
                      Adjust the factor sliders on the left to see how this
                      product's position would change.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {!product && (
        <div className="mt-20 text-center">
          <SlidersHorizontal size={48} className="mx-auto text-slate-300" />
          <p className="mt-4 text-sm text-slate-400">
            Select a listing page and product above to start simulating.
          </p>
        </div>
      )}
    </div>
  );
}
