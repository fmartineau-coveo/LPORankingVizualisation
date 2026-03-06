import { useState } from 'react';
import {
  LayoutDashboard,
  Search,
  GitCompareArrows,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const NAV = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'explorer', label: 'Ranking Explorer', icon: Search },
  { id: 'comparison', label: 'Compare Products', icon: GitCompareArrows },
  { id: 'whatif', label: 'What-If Simulator', icon: SlidersHorizontal },
];

export default function Layout({ page, onNavigate, children }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside
        className={`relative flex flex-col border-r border-purple-100 bg-white transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-purple-100 px-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-600 to-purple-400">
            <Sparkles size={16} className="text-white" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="truncate font-display text-sm font-semibold text-slate-800">
                Merchandising Hub
              </h1>
              <p className="truncate text-2xs text-slate-400">
                Listing Page Optimizer
              </p>
            </div>
          )}
        </div>

        {/* Nav items */}
        <nav className="mt-4 flex flex-1 flex-col gap-1 px-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-purple-50 text-purple-700 shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  size={18}
                  className={
                    active
                      ? 'text-purple-600'
                      : 'text-slate-400 group-hover:text-slate-500'
                  }
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm hover:text-purple-600"
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>

        {/* Footer */}
        {!collapsed && (
          <div className="border-t border-purple-100 p-4">
            <p className="text-2xs text-slate-400">
              Powered by LPO Ranking Model
            </p>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="relative flex-1 overflow-y-auto">
        <div className="relative z-10">{children}</div>
      </main>
    </div>
  );
}
