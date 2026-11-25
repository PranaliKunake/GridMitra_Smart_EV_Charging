import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Car, Zap, Calendar, ListOrdered, AlertCircle,
  Clock, History, Sun, Bell, User, Gauge, Settings, BarChart3,
  Megaphone, ShieldAlert, PlaySquare, LogOut, Cpu
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'SOCIETY_ADMIN' || user?.role === 'SIMULATION_OPERATOR';
  const isOperator = user?.role === 'SIMULATION_OPERATOR';

  const residentLinks = [
    { to: '/resident/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/resident/evs', label: 'My EVs', icon: Car },
    { to: '/resident/request', label: 'Request Charging', icon: Zap },
    { to: '/resident/schedule', label: 'Schedule', icon: Calendar },
    { to: '/resident/fairshare', label: 'FairShare Queue', icon: ListOrdered },
    { to: '/resident/emergency', label: 'EmergencyBoost', icon: AlertCircle },
    { to: '/resident/chargers', label: 'Charger Availability', icon: Clock },
    { to: '/resident/session', label: 'Active Session', icon: PlaySquare },
    { to: '/resident/history', label: 'History & Receipts', icon: History },
    { to: '/resident/solar', label: 'SolarCredits', icon: Sun },
    { to: '/resident/notifications', label: 'Notifications', icon: Bell },
    { to: '/resident/profile', label: 'My Profile', icon: User },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Admin Overview', icon: LayoutDashboard },
    { to: '/admin/capacity', label: 'Capacity Monitoring', icon: Gauge },
    { to: '/admin/queue', label: 'FairShare Queue', icon: ListOrdered },
    { to: '/admin/chargers', label: 'Charger Management', icon: Zap },
    { to: '/admin/sessions', label: 'Session Management', icon: Clock },
    { to: '/admin/evs', label: 'EV Registrations', icon: Car },
    { to: '/admin/residents', label: 'Residents Directory', icon: User },
    { to: '/admin/predictions', label: 'ChargePredict', icon: Cpu },
    { to: '/admin/solar', label: 'Solar Management', icon: Sun },
    { to: '/admin/analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/admin/settings', label: 'Society Settings', icon: Settings },
    { to: '/admin/activity-logs', label: 'Activity Logs', icon: ShieldAlert },
  ];

  const simulationLinks = [
    { to: '/simulation', label: 'Simulation Center', icon: Cpu },
  ];

  const links = isAdmin ? adminLinks : residentLinks;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-navy-900/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 bg-navy-900 text-slate-300 z-50 flex flex-col transition-transform duration-300 ease-in-out border-r border-navy-800 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-navy-800/80">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-green to-emerald-400 flex items-center justify-center text-navy-900 font-extrabold shadow-glow">
              <Zap className="w-4 h-4 fill-current" />
            </div>
            <div>
              <span className="text-lg font-bold text-white tracking-tight">GridMitra</span>
              <span className="text-[10px] block text-brand-green font-semibold uppercase -mt-1 tracking-wider">
                Smart Energy
              </span>
            </div>
          </NavLink>
        </div>

        {/* User Role Badge */}
        <div className="px-6 py-3 border-b border-navy-800/40 bg-navy-800/30">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Current Workspace</p>
          <div className="flex items-center justify-between mt-0.5">
            <span className="text-xs font-bold text-white truncate">{user?.name}</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-green/10 text-brand-green border border-brand-green/20">
              {user?.role === 'SOCIETY_ADMIN' ? 'ADMIN' : user?.role === 'SIMULATION_OPERATOR' ? 'OPERATOR' : 'RESIDENT'}
            </span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            {isAdmin ? 'Administration' : 'Resident Portal'}
          </p>
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${isActive
                    ? 'bg-brand-green text-navy-900 font-bold shadow-soft'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{link.label}</span>
              </NavLink>
            );
          })}

          {/* Simulation Link (Available for Admins & Operators) */}
          {(isAdmin || isOperator) && (
            <div className="pt-4 mt-4 border-t border-navy-800/80">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Hackathon Demo
              </p>
              {simulationLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${isActive
                        ? 'bg-amber-400 text-navy-900 font-bold shadow-soft'
                        : 'text-amber-400/90 hover:bg-navy-800 hover:text-amber-300'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0 text-amber-400" />
                    <span className="truncate">{link.label}</span>
                  </NavLink>
                );
              })}
            </div>
          )}
        </nav>

        {/* Footer with Logout */}
        <div className="p-4 border-t border-navy-800/80">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};
