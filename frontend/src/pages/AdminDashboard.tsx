import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend, CartesianGrid, LineChart, Line } from 'recharts';
import { api } from '../lib/api';
import type { Appointment, Doctor } from '../types';
import { MetricCard } from '../components/ui/DashboardPrimitives';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { TrendingUp, Users, CheckCircle2, HelpCircle } from 'lucide-react';

interface AnalyticsSummary {
  date: string;
  appointmentsCount: number;
  avgWaitingMinutes: number;
}

interface SupportTicket {
  id: number;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
}

const STATUS_COLORS = {
  COMPLETED: '#10b981',
  BOOKED: '#3b82f6',
  IN_PROGRESS: '#f59e0b',
  NO_SHOW: '#ef4444',
  CANCELLED: '#8b5cf6',
};

const TICKET_STATUS_COLORS = {
  OPEN: '#ef4444',
  IN_PROGRESS: '#f59e0b',
  RESOLVED: '#10b981',
  CLOSED: '#6b7280',
};

export function AdminDashboard() {
  const date = useMemo(() => new Date().toISOString().split('T')[0], []);

  const doctors = useQuery({
    queryKey: ['doctors'],
    queryFn: async () => (await api.get<Doctor[]>('/api/doctors')).data,
  });

  const appointments = useQuery({
    queryKey: ['appointments-all'],
    queryFn: async () => (await api.get<Appointment[]>('/api/appointments/all')).data,
  });

  const analytics = useQuery({
    queryKey: ['analytics', date],
    queryFn: async () => (await api.get<AnalyticsSummary>(`/api/analytics/daily?date=${date}`)).data,
  });

  const supportTickets = useQuery({
    queryKey: ['support-tickets'],
    queryFn: async () => (await api.get<SupportTicket[]>('/api/support/tickets')).data,
    enabled: true,
  });

  // Calculate statistics
  const totalAppointments = appointments.data?.length ?? 0;
  const completedCount = appointments.data?.filter((a) => a.status === 'COMPLETED').length ?? 0;
  const bookedCount = appointments.data?.filter((a) => a.status === 'BOOKED').length ?? 0;
  const inProgressCount = appointments.data?.filter((a) => a.status === 'IN_PROGRESS').length ?? 0;
  const noShowCount = appointments.data?.filter((a) => a.status === 'NO_SHOW').length ?? 0;
  const completionRate = totalAppointments > 0 ? Math.round((completedCount / totalAppointments) * 100) : 0;

  // Support ticket stats
  const totalTickets = supportTickets.data?.length ?? 0;
  const openTickets = supportTickets.data?.filter((t) => t.status === 'OPEN').length ?? 0;
  const inProgressTickets = supportTickets.data?.filter((t) => t.status === 'IN_PROGRESS').length ?? 0;
  const resolvedTickets = supportTickets.data?.filter((t) => t.status === 'RESOLVED').length ?? 0;
  const criticalTickets = supportTickets.data?.filter((t) => t.priority === 'CRITICAL').length ?? 0;

  // Status distribution for pie chart
  const statusDistribution = [
    { name: 'Completed', value: completedCount, color: STATUS_COLORS.COMPLETED },
    { name: 'Booked', value: bookedCount, color: STATUS_COLORS.BOOKED },
    { name: 'In Progress', value: inProgressCount, color: STATUS_COLORS.IN_PROGRESS },
    { name: 'No Show', value: noShowCount, color: STATUS_COLORS.NO_SHOW },
  ].filter((item) => item.value > 0);

  // Ticket status distribution
  const ticketStatusDistribution = [
    { name: 'Open', value: openTickets, color: TICKET_STATUS_COLORS.OPEN },
    { name: 'In Progress', value: inProgressTickets, color: TICKET_STATUS_COLORS.IN_PROGRESS },
    { name: 'Resolved', value: resolvedTickets, color: TICKET_STATUS_COLORS.RESOLVED },
    { name: 'Closed', value: (totalTickets - openTickets - inProgressTickets - resolvedTickets), color: TICKET_STATUS_COLORS.CLOSED },
  ].filter((item) => item.value > 0);

  // Doctor efficiency chart
  const doctorEfficiency = (doctors.data ?? [])
    .map((doctor) => ({
      name: doctor.name.split(' ')[0],
      avgTime: doctor.averageConsultationMinutes,
      delay: doctor.delayMinutes,
    }))
    .slice(0, 8);

  // Appointment trends (last 7 days - real data)
  const appointmentTrends = useMemo(() => {
    if (!appointments.data || appointments.data.length === 0) return [];

    // Group appointments by date
    const trendMap: Record<string, { total: number; completed: number }> = {};
    const today = new Date();

    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      trendMap[dateStr] = { total: 0, completed: 0 };
    }

    // Count appointments by date
    appointments.data.forEach((apt) => {
      if (apt.appointmentDate) {
        const dateStr = apt.appointmentDate.split('T')[0];
        if (trendMap[dateStr]) {
          trendMap[dateStr].total++;
          if (apt.status === 'COMPLETED') {
            trendMap[dateStr].completed++;
          }
        }
      }
    });

    // Format for chart
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return Object.entries(trendMap).map(([dateStr, data]) => {
      const date = new Date(dateStr);
      return {
        day: days[date.getDay()],
        date: dateStr,
        appointments: data.total,
        completed: data.completed,
      };
    });
  }, [appointments.data]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Admin Dashboard</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">Hospital analytics and performance metrics</p>
        </div>
        <Badge variant="default" className="gap-1.5 px-2 bg-green-500 ">
          <div className="h-2 w-2 rounded-full bg-white" />
          Live
        </Badge>
      </div>

      {/* Key Metrics - Consolidated */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        <MetricCard
          label="Total Doctors"
          value={doctors.data?.length ?? 0}
          hint="Active profiles"
          tone="teal"
        />
        <MetricCard
          label="Total Appointments"
          value={totalAppointments}
          hint="All time records"
          tone="slate"
        />
        <MetricCard
          label="Completion Rate"
          value={`${completionRate}%`}
          hint={`${completedCount} completed`}
          tone="teal"
        />
        <MetricCard
          label="Avg Wait Time"
          value={`${analytics.data?.avgWaitingMinutes ?? 0} min`}
          hint="Queue efficiency"
          tone="orange"
        />
        <MetricCard
          label="Support Tickets(Active)"
          value={openTickets}
          hint={`${criticalTickets} critical`}
          tone="slate"
        />
      </section>

      {/* Charts Grid - Main Analytics */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Status Distribution - Pie Chart */}
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              Appointment Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statusDistribution.length > 0 ? (
              <div className="flex justify-center">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${value}`} />
                    <Legend verticalAlign="bottom" height={30} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center text-slate-500">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Doctor Efficiency - Bar Chart */}
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              Doctor Consultation Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            {doctorEfficiency.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={doctorEfficiency}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="avgTime" fill="#0f766e" name="Avg (min)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-64 items-center justify-center text-slate-500">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Support Ticket Status */}
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              Support Tickets
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ticketStatusDistribution.length > 0 ? (
              <div className="flex justify-center">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={ticketStatusDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {ticketStatusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${value}`} />
                    <Legend verticalAlign="bottom" height={30} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center text-slate-500">
                <p className="text-center">No tickets yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Appointment Trends */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            Appointment Trends (Last 7 Days)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {appointmentTrends.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={appointmentTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="appointments"
                  stroke="#0f766e"
                  strokeWidth={2}
                  dot={{ fill: '#0f766e', r: 4 }}
                  name="Total Appointments"
                />
                <Line
                  type="monotone"
                  dataKey="completed"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: '#10b981', r: 4 }}
                  name="Completed"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-64 items-center justify-center text-slate-500">
              No trend data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Stats - Key Insights */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Critical Tickets
              </p>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">{criticalTickets}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Priority issues</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                No-Show Rate
              </p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {totalAppointments > 0 ? Math.round((noShowCount / totalAppointments) * 100) : 0}%
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{noShowCount} no-shows</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Avg Consultation
              </p>
              <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">
                {Math.round((doctors.data?.reduce((sum, d) => sum + d.averageConsultationMinutes, 0) ?? 0) / (doctors.data?.length ?? 1))} min
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Across all doctors</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Appointments/Doctor
              </p>
              <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">
                {doctors.data?.length ? Math.round(totalAppointments / doctors.data.length) : 0}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Average per doctor</p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}