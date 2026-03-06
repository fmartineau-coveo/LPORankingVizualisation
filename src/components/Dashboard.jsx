import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  ShoppingCart,
  MousePointerClick,
  ArrowRight,
} from 'lucide-react';
import { plps, FACTORS, FACTOR_KEYS } from '../data/dataset';
import { enrichPLP, computePLPSummary } from '../data/analysis';

const STAGGER = 0.08;

function DominanceBar({ counts, total }) {
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
      {FACTOR_KEYS.map((fk) => {
        const pct = (counts[fk] / total) * 100;
        return (
          <div
            key={fk}
            style={{ width: `${pct}%`, backgroundColor: FACTORS[fk].color }}
            className="transition-all duration-500"
            title={`${FACTORS[fk].name}: ${counts[fk]} products`}
          />
        );
      })}
    </div>
  );
}

function PLPCard({ plp, index, onSelect }) {
  const enriched = useMemo(() => enrichPLP(plp), [plp]);
  const summary = useMemo(() => computePLPSummary(enriched), [enriched]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * STAGGER, duration: 0.4 }}
      className="card group cursor-pointer overflow-hidden transition-all duration-300 hover:border-purple-200 hover:shadow-md"
      onClick={() => onSelect(plp.id)}
    >
      {/* Color accent strip */}
      <div
        className="h-1"
        style={{
          background: `linear-gradient(90deg, ${FACTORS[summary.dominantFactor].color}, ${FACTORS[summary.dominantFactor].colorMuted})`,
        }}
      />

      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-lg font-medium text-slate-800">
              {plp.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">{plp.slug}</p>
          </div>
          <ArrowRight
            size={16}
            className="mt-1 text-slate-300 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100"
          />
        </div>

        {/* Products count */}
        <div className="mt-4">
          <p className="label-caps mb-1">Products</p>
          <p className="score-text text-lg text-slate-800">
            {summary.productCount}
          </p>
        </div>

        {/* Factor dominance */}
        <div className="mt-4">
          <p className="label-caps mb-1.5">Factor Dominance Split</p>
          <DominanceBar
            counts={summary.dominanceCounts}
            total={summary.productCount}
          />
          <div className="mt-2 flex gap-3">
            {FACTOR_KEYS.map((fk) => (
              <span key={fk} className="flex items-center gap-1 text-2xs text-slate-500">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: FACTORS[fk].color }}
                />
                {FACTORS[fk].name.split(' ')[0]} ({summary.dominanceCounts[fk]})
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Dashboard({ onSelectPLP }) {
  return (
    <div className="p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="font-display text-3xl font-normal tracking-tight text-slate-800">
          Listing Page Overview
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
          Explore how the Listing Page Optimizer ranks products across your
          catalog. Each listing page's ranking is shaped by three key factors:{' '}
          <span className="text-factor-momentum font-medium">Momentum</span>,{' '}
          <span className="text-factor-conversion font-medium">Conversion Efficiency</span>,
          and <span className="text-factor-engagement font-medium">Engagement</span>.
        </p>
      </motion.div>

      {/* Factor legend */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="mt-6 flex flex-wrap gap-3"
      >
        {FACTOR_KEYS.map((fk) => {
          const f = FACTORS[fk];
          const icons = { momentum: TrendingUp, conversion: MousePointerClick, engagement: ShoppingCart };
          const Icon = icons[fk];
          return (
            <div
              key={fk}
              className="card flex items-start gap-3 p-4"
              style={{ borderColor: `${f.color}25` }}
            >
              <div
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${f.color}12` }}
              >
                <Icon size={15} style={{ color: f.color }} />
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: f.color }}>
                  {f.name}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  {f.description}
                </p>
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* PLP Cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-2">
        {plps.map((plp, i) => (
          <PLPCard
            key={plp.id}
            plp={plp}
            index={i}
            onSelect={onSelectPLP}
          />
        ))}
      </div>
    </div>
  );
}
