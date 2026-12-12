import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  Cpu,
  GitPullRequest,
  HelpCircle,
  History,
  Info,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefix?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Learn the Algorithm', to: '/learn', icon: BookOpen },
  {
    label: 'Interactive Simulator',
    to: '/simulator',
    icon: Cpu,
    matchPrefix: '/simulator',
  },
  { label: 'Resource Request', to: '/request', icon: GitPullRequest },
  { label: 'Practice & Quiz', to: '/quiz', icon: HelpCircle },
  { label: 'Simulation History', to: '/history', icon: History },
  { label: 'About Project', to: '/about', icon: Info },
];

export const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { activeConfig, isConfiguredByUser } = useSimulation();
  const location = useLocation();

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 px-0 py-4 space-y-0.5 overflow-y-auto" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.matchPrefix
          ? location.pathname.startsWith(item.matchPrefix)
          : location.pathname === item.to;

        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => isMobile && setMobileOpen(false)}
            title={collapsed && !isMobile ? item.label : undefined}
            className={`group flex items-center gap-3 px-4 py-3 text-sm transition-colors border-l-[3px] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-neutral-950 ${
              isActive
                ? 'border-l-[#DC2626] bg-neutral-100 text-neutral-950 font-semibold'
                : 'border-l-transparent text-neutral-600 font-medium hover:bg-neutral-50 hover:text-neutral-950'
            }`}
          >
            <Icon
              className={`w-4 h-4 shrink-0 ${
                isActive
                  ? 'text-[#DC2626]'
                  : 'text-neutral-400 group-hover:text-neutral-900'
              }`}
            />
            {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F6F4] text-[#0A0A0A]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-neutral-200 bg-white transition-all duration-200 shrink-0 sticky top-0 h-screen ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-neutral-200">
          {!collapsed && (
            <NavLink to="/" className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 bg-neutral-950 flex items-center justify-center text-white shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-[0.12em] uppercase text-neutral-950 truncate">
                  Banker&apos;s Lab
                </p>
                <p className="text-[10px] uppercase tracking-[0.08em] text-neutral-500 truncate">
                  Deadlock Avoidance
                </p>
              </div>
            </NavLink>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-neutral-950 mx-auto lg:mx-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderNavLinks(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-neutral-950/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white border-r border-neutral-300 flex flex-col h-full z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-neutral-200">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-neutral-950 flex items-center justify-center text-white">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold tracking-[0.12em] uppercase text-neutral-950">
                  Banker&apos;s Lab
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-neutral-500 hover:text-neutral-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-200 bg-white sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 text-neutral-700 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-neutral-950"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#DC2626]">
                  OS Deadlock Avoidance
                </span>
                <span className="hidden sm:inline text-neutral-300">/</span>
                <span className="hidden sm:inline text-xs font-medium text-neutral-500 truncate">
                  Banker&apos;s Algorithm Interactive Simulator
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <NavLink
              to="/simulator/configure"
              className="hidden sm:inline-flex items-center gap-2.5 px-3 py-1.5 text-xs font-medium bg-[#F6F6F4] border border-neutral-300 text-neutral-800 hover:border-neutral-950 transition-colors"
              title="Active system configuration"
            >
              <span
                className={`w-2 h-2 ${
                  isConfiguredByUser ? 'bg-emerald-600' : 'bg-neutral-400'
                }`}
              />
              <span className="max-w-[180px] truncate">{activeConfig.name}</span>
              <span className="font-mono text-[11px] text-neutral-500">
                ({activeConfig.processNames.length}P × {activeConfig.resourceNames.length}R)
              </span>
            </NavLink>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-[1400px] w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};
