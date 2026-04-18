import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Activity, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { saveAuth } from '../lib/storage';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { applyTheme, readTheme, saveTheme, type ThemeMode } from '../lib/theme';
import type { AuthUser } from '../types';

export function LoginPage() {
  const [email, setEmail] = useState('admin@mediqueue.com');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(readTheme());
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    saveTheme(nextTheme);
    applyTheme(nextTheme);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { data } = await api.post<AuthUser>('/api/auth/login', { email, password });
      saveAuth(data);
      navigate(`/dashboard/${data.role.toLowerCase()}`);
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/20 to-slate-50 dark:from-slate-950 dark:via-slate-900/30 dark:to-slate-950 flex flex-col">
      <Button
        onClick={toggleTheme}
        variant="secondary"
        className="absolute right-4 top-4"
        size="sm"
      >
        {theme === 'light' ? 'Dark' : 'Light'}
      </Button>

      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8 text-center">
            <Link to="/" className="mb-4 inline-flex items-center justify-center gap-2 hover:opacity-80 transition">
              <div className="rounded-lg bg-teal-600 p-3 text-white">
                <Activity className="h-6 w-6" />
              </div>
              <div className="text-left">
                <h1 className="font-bold text-slate-900 dark:text-slate-100">MediQueue</h1>
                <p className="text-xs text-teal-600 dark:text-cyan-400">Smart Hospital Queue</p>
              </div>
            </Link>
          </div>

          <Card className="shadow-xl">
            <CardHeader className="space-y-1">
              <CardTitle>Welcome back</CardTitle>
              <CardDescription>Sign in to your account to continue</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmit} className="space-y-4">
                {/* Email Input */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-900 dark:text-slate-100">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                    required
                  />
                </div>

                {/* Password Input */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-900 dark:text-slate-100">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                    required
                  />
                </div>

                {/* Error Message */}
                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300">
                    {error}
                  </div>
                )}

                {/* Demo Credentials Info */}
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/20 dark:text-blue-300">
                  Demo credentials:<br />
                  <strong>Email:</strong> admin@mediqueue.com<br />
                  <strong>Password:</strong> Admin@123
                </div>

                {/* Submit Button */}
                <Button type="submit" className="w-full gap-2" disabled={isLoading}>
                  {isLoading ? 'Signing in...' : 'Sign In'}
                  {!isLoading && <ArrowRight className="h-4 w-4" />}
                </Button>

                {/* Register Link */}
                <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                  Don't have an account?{' '}
                  <Link to="/register" className="font-semibold text-teal-600 hover:text-teal-700 dark:text-cyan-400 dark:hover:text-cyan-300">
                    Register here
                  </Link>
                </p>

                {/* Back to Home */}
                <p className="text-center">
                  <Link to="/" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200">
                    ← Back to home
                  </Link>
                </p>
              </form>
            </CardContent>
          </Card>

          {/* Demo Note */}
          <div className="mt-6 text-center">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              This is a demo environment. Use the credentials above to explore the platform.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
