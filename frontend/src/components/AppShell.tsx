import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { clearAuth, readAuth } from '../lib/storage';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { applyTheme, readTheme, saveTheme, type ThemeMode } from '../lib/theme';
import { api } from '../lib/api';
import type { Doctor } from '../types';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { Separator } from './ui/separator';
import { Switch } from './ui/switch';
import { LogOut, Sun, Moon, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';


const navItems = [
  { to: '/dashboard/patient', label: 'Patient Dashboard', roles: ['PATIENT'] },
  { to: '/dashboard/patient/booking', label: 'Book Appointment', roles: ['PATIENT'], icon: 'Calendar' },
  { to: '/dashboard/patient/doctors', label: 'Find Doctors', roles: ['PATIENT'], icon: 'Search' },
  { to: '/dashboard/doctor', label: 'Doctor Dashboard', roles: ['DOCTOR'] },
  { to: '/dashboard/doctor/appointments', label: 'Daily Appointments', roles: ['DOCTOR'], icon: 'Calendar' },
  { to: '/dashboard/doctor/availability', label: 'Availability', roles: ['DOCTOR'], icon: 'Clock' },
  { to: '/dashboard/doctor/queue', label: 'Live Queue', roles: ['DOCTOR'], icon: 'Users' },
  { to: '/dashboard/doctor/profile', label: 'Profile', roles: ['DOCTOR'], icon: 'User' },
  { to: '/dashboard/admin', label: 'Admin Dashboard', roles: ['ADMIN'] },
  { to: '/dashboard/admin/approvals', label: 'Doctor Approvals', roles: ['ADMIN'], icon: 'CheckCircle' },
  { to: '/dashboard/admin/doctors', label: 'Manage Doctors', roles: ['ADMIN'], icon: 'Users' },
  { to: '/dashboard/admin/appointments', label: 'Manage Appointments', roles: ['ADMIN'], icon: 'Calendar' },
  { to: '/dashboard/admin/analytics', label: 'Analytics', roles: ['ADMIN'], icon: 'BarChart3' },
  { to: '/dashboard/support', label: 'Support', roles: ['PATIENT', 'DOCTOR', 'ADMIN'], icon: 'HelpCircle' },
];

export function AppShell() {
  const auth = readAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState<ThemeMode>(readTheme());
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch doctor data if user is a doctor
  const { data: doctor } = useQuery({
    queryKey: ['doctor-me'],
    queryFn: async () => (await api.get<Doctor>('/api/doctors/me')).data,
    enabled: auth?.role === 'DOCTOR',
  });

  const logout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      {/* Animated background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50/20 via-slate-50 to-slate-100 dark:from-teal-950/10 dark:via-slate-950 dark:to-slate-900" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/75 dark:border-slate-800 dark:bg-slate-900/95 dark:supports-[backdrop-filter]:bg-slate-900/75">
        <div className="mx-auto flex max-w-full items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          {/* Left: Menu Button + Logo */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-cyan-600 shadow-lg">
                <span className="font-bold text-white">MQ</span>
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">MediQueue</h1>
                <p className="text-xs text-teal-600 dark:text-cyan-400">Smart Hospital Queue System</p>
              </div>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              <Switch
                checked={theme === 'dark'}
                onCheckedChange={() => {
                  const nextTheme: ThemeMode = theme === 'light' ? 'dark' : 'light';
                  setTheme(nextTheme);
                  saveTheme(nextTheme);
                  applyTheme(nextTheme);
                }}
              />
              <Moon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            </div>

            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />

            {/* User Info */}
            <div className="hidden sm:flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {auth?.role === 'DOCTOR' && doctor ? doctor.name : auth?.fullName}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{auth?.role}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 shadow-md" />
            </div>

            {/* Logout Button */}
            <Button
              onClick={logout}
              variant="secondary"
              size="sm"
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 dark:bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={cn(
          'fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 transform bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 ease-in-out overflow-y-auto',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="p-4 space-y-4">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-3">Navigation</p>
          </div>
          <nav className="space-y-1">
            {navItems
              .filter((item) => item.roles.includes(auth?.role || ''))
              .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg shadow-teal-600/20 dark:shadow-cyan-600/20'
                        : 'text-slate-700 hover:bg-slate-100/60 dark:text-slate-300 dark:hover:bg-slate-800/60',
                    )
                  }
                >
                  <span className="h-1 w-1 rounded-full bg-current opacity-60" />
                  {item.label}
                </NavLink>
              ))}
          </nav>

          <Separator className="my-4" />

          <Card className="border-slate-200 bg-gradient-to-br from-teal-50 to-cyan-50/50 dark:border-slate-800 dark:from-slate-800/50 dark:to-slate-800/30">
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">About</p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Unified queue management, appointment booking, and real-time analytics for hospitals.
              </p>
            </CardContent>
          </Card>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
