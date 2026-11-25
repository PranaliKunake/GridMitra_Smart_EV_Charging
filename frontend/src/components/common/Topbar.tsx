import React from 'react';
import { Menu, Bell, ShieldCheck, Sun, Zap, User, Play, Pause } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { NavLink } from 'react-router-dom';

interface TopbarProps {
  onToggleSidebar: () => void;
  title?: string;
  subtitle?: string;
}

export const Topbar: React.FC<TopbarProps> = ({ onToggleSidebar, title, subtitle }) => {
  const { user } = useAuthStore();
  const { state: simState } = useSimulationStore();

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 sticky top-0 z-30 px-4 lg:px-8 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base font-bold text-navy-900 leading-tight">
            {title || 'Dashboard'}
          </h1>
          {subtitle && <p className="text-xs text-slate-500 hidden sm:block">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Active Simulation Indicator Pill */}
        {simState?.simulation && (
          <NavLink
            to="/simulation"
            className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-navy-900 border border-slate-200 transition-colors"
          >
            <span className={`w-2 h-2 rounded-full ${simState.simulation.is_running ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <span>Sim: {simState.simulation.selected_profile === 'LARGE_SOCIETY' ? 'Large CHS' : 'Small CHS'}</span>
            <span className="text-[10px] text-slate-500">({simState.simulation.speed}x)</span>
          </NavLink>
        )}

        {/* Notifications Button */}
        <NavLink
          to={user?.role === 'RESIDENT' ? '/resident/notifications' : '/admin/announcements'}
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 relative transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-green ring-2 ring-white" />
        </NavLink>

        {/* User Pill */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-navy-900 text-brand-green flex items-center justify-center font-bold text-xs">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-navy-900 leading-none">{user?.name}</p>
            <p className="text-[10px] text-slate-400 capitalize">{user?.role?.toLowerCase().replace('_', ' ')}</p>
          </div>
        </div>
      </div>
    </header>
  );
};
