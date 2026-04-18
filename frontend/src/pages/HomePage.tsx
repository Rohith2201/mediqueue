import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Clock, Users, Zap, ArrowRight, Menu, X } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { applyTheme, readTheme, saveTheme, type ThemeMode } from '../lib/theme';

export function HomePage() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState<ThemeMode>(readTheme());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    saveTheme(nextTheme);
    applyTheme(nextTheme);
  };

  const features = [
    {
      icon: <Clock className="h-8 w-8" />,
      title: 'Smart Queue Management',
      description: 'Real-time queue tracking and patient flow optimization with live WebSocket updates.',
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'Multi-Role Dashboard',
      description: 'Tailored interfaces for patients, doctors, and administrators with role-based access.',
    },
    {
      icon: <Activity className="h-8 w-8" />,
      title: 'Live Analytics',
      description: 'Comprehensive reporting and operational KPIs for hospital management and planning.',
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: 'Instant Booking',
      description: 'Seamless appointment scheduling with real-time availability and automatic confirmations.',
    },
  ];

  const roles = [
    {
      role: 'Patient',
      description: 'Book appointments, check queue status, and manage your medical visits.',
      features: ['Smart Booking', 'Live Queue Tracking', 'History & Records'],
    },
    {
      role: 'Doctor',
      description: 'Manage appointments, availability, and patient flow in real-time.',
      features: ['Daily Schedule', 'Queue Overview', 'Availability Management'],
    },
    {
      role: 'Admin',
      description: 'Monitor system performance, manage doctors, and view analytics.',
      features: ['System Analytics', 'Doctor Management', 'Queue Insights'],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-teal-50/30 to-slate-50 dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200/50 bg-white/80 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-teal-600 p-2 text-white">
                <Activity className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-bold text-slate-900 dark:text-slate-100">MediQueue</h1>
                <p className="text-xs text-teal-600 dark:text-cyan-400">Smart Hospital Queue</p>
              </div>
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <Button variant="ghost" onClick={toggleTheme}>
                {theme === 'light' ? 'Dark' : 'Light'}
              </Button>
              <Button variant="secondary" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button onClick={() => navigate('/register')}>
                Register
              </Button>
            </div>

            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden">
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              <Button variant="ghost" className="w-full justify-start" onClick={toggleTheme}>
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </Button>
              <Button variant="secondary" className="w-full justify-start" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button className="w-full justify-start" onClick={() => navigate('/register')}>
                Register
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge className="mb-4">Transforming Healthcare Operations</Badge>
          <h2 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-5xl md:text-6xl">
            Intelligent Queue Management for Modern Hospitals
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            Streamline patient flow, reduce wait times, and enhance operational efficiency with MediQueue's real-time queue management and analytics platform.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Button size="lg" onClick={() => navigate('/register')} className="gap-2">
              Get Started <ArrowRight className="h-5 w-5" />
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('/login')}>
              Sign In
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Platform Features</h3>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Everything you need to manage hospital queues efficiently</p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title} className="border-slate-200/80 dark:border-slate-800">
              <CardContent className="p-6">
                <div className="rounded-lg bg-teal-50 p-3 w-fit text-teal-600 dark:bg-cyan-900/30 dark:text-cyan-200">
                  {feature.icon}
                </div>
                <h4 className="mt-4 font-semibold text-slate-900 dark:text-slate-100">{feature.title}</h4>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Role-Based Access */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Built for Everyone</h3>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Tailored dashboards for each role in the hospital ecosystem</p>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {roles.map((roleItem) => (
            <Card key={roleItem.role} className="border-slate-200/80 hover:shadow-lg transition-shadow dark:border-slate-800">
              <CardHeader>
                <Badge variant="secondary" className="w-fit">{roleItem.role}</Badge>
                <CardTitle className="mt-2">{roleItem.role} Dashboard</CardTitle>
                <CardDescription>{roleItem.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {roleItem.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <div className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Card className="border-teal-200/50 bg-gradient-to-r from-teal-50 to-cyan-50 dark:border-teal-900/50 dark:from-teal-950/30 dark:to-cyan-950/30">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Ready to Transform Your Hospital?</h3>
            <p className="mt-2 text-slate-600 dark:text-slate-400">Join healthcare providers using MediQueue to optimize patient flow and improve operational efficiency.</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button size="lg" onClick={() => navigate('/register')} className="gap-2">
                Create Account <ArrowRight className="h-5 w-5" />
              </Button>
              <Button size="lg" variant="secondary" onClick={() => navigate('/login')}>
                Existing User
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/50 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-slate-600 dark:text-slate-400">© 2026 MediQueue. Smart Hospital Queue Management.</p>
            <div className="flex gap-4 text-sm text-slate-600 dark:text-slate-400">
              <a href="#" className="hover:text-teal-600 dark:hover:text-cyan-400">Privacy</a>
              <a href="#" className="hover:text-teal-600 dark:hover:text-cyan-400">Terms</a>
              <a href="#" className="hover:text-teal-600 dark:hover:text-cyan-400">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
