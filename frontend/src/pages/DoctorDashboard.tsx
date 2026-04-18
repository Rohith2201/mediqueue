import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Appointment, Doctor } from '../types';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Progress } from '../components/ui/progress';

export function DoctorDashboard() {
  const navigate = useNavigate();
  const today = useMemo(() => new Date().toISOString().split('T')[0] ?? '', []);
  const qc = useQueryClient();

  const me = useQuery({
    queryKey: ['doctor-me'],
    queryFn: async () => (await api.get<Doctor>('/api/doctors/me')).data,
  });

  const doctorId = me.data?.id;

  const appointments = useQuery({
    queryKey: ['doctor-daily', doctorId, today],
    enabled: Boolean(doctorId),
    queryFn: async () => (await api.get<Appointment[]>(`/api/appointments/doctor/${doctorId}/daily?date=${today}`)).data,
    refetchInterval: 10_000,
  });

  const updateStatus = useMutation({
    mutationFn: async (params: { appointmentId: number; status: string }) => {
      return api.patch(`/api/appointments/${params.appointmentId}/status?status=${params.status}`);
    },
    onSuccess: async (_, variables) => {
      await qc.invalidateQueries({ queryKey: ['doctor-daily', doctorId, today] });
      if (variables.status === 'IN_PROGRESS') {
        navigate('/appointments');
      }
    },
  });

  if (me.isError) {
    return (
      <Card className="border-red-200 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300">
        <CardContent className="p-5">Unable to load doctor profile for this account. Please login again or contact admin.</CardContent>
      </Card>
    );
  }

  const totalAppointments = appointments.data?.length ?? 0;
  const activeAppointments = appointments.data?.filter((item) => item.status === 'IN_PROGRESS').length ?? 0;
  const completedAppointments = appointments.data?.filter((item) => item.status === 'COMPLETED').length ?? 0;
  const completionRate = totalAppointments > 0 ? Math.round((completedAppointments / totalAppointments) * 100) : 0;

  // Get next appointment (first booked appointment)
  const nextAppointment = appointments.data?.find(
    (apt) => apt.status === 'BOOKED'
  );

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="space-y-3 rounded-lg">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-50">Welcome back, Dr. {me.data?.name?.split(' ')[1] || 'Doctor'}</h1>
        <p className="text-lg text-slate-600 dark:text-slate-300">{me.data?.specialty || 'Specialty'} • Today's Schedule</p>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Doctor Info */}
        <Card className="border-slate-200 bg-gradient-to-br from-slate-50 to-slate-50/50 hover:shadow-lg transition-shadow dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900">
          <CardContent className="pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">👨‍⚕️ Your Profile</p>
            <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-slate-100">{me.data?.name ?? 'Loading'}</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{me.data?.specialty}</p>
          </CardContent>
        </Card>

        {/* In Progress */}
        <Card className="border-slate-200 bg-gradient-to-br from-blue-50 to-blue-50/50 hover:shadow-lg transition-shadow dark:border-slate-700 dark:from-blue-950/20 dark:to-slate-900">
          <CardContent className="pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">🔴 Active Now</p>
            <p className="mt-3 text-4xl font-bold text-blue-600 dark:text-blue-400">{activeAppointments}</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">patient visit{activeAppointments !== 1 ? 's' : ''}</p>
          </CardContent>
        </Card>

        {/* Completed */}
        <Card className="border-slate-200 bg-gradient-to-br from-emerald-50 to-emerald-50/50 hover:shadow-lg transition-shadow dark:border-slate-700 dark:from-emerald-950/20 dark:to-slate-900">
          <CardContent className="pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">✓ Done Today</p>
            <p className="mt-3 text-4xl font-bold text-emerald-600 dark:text-emerald-400">{completedAppointments}</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">appointments completed</p>
          </CardContent>
        </Card>

        {/* Total */}
        <Card className="border-slate-200 bg-gradient-to-br from-amber-50 to-amber-50/50 hover:shadow-lg transition-shadow dark:border-slate-700 dark:from-amber-950/20 dark:to-slate-900">
          <CardContent className="pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">📅 Scheduled</p>
            <p className="mt-3 text-4xl font-bold text-amber-600 dark:text-amber-400">{totalAppointments}</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">appointments today</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Progress */}
      <Card className="border-slate-200 bg-gradient-to-br from-white to-slate-50 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl">Today's Performance</CardTitle>
          <CardDescription>How you're progressing through today's appointments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-end justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Completion Progress</span>
                <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">{completionRate}%</span>
              </div>
              <Progress value={completionRate} className="h-3 rounded-full" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {completedAppointments} out of {totalAppointments} appointments {completedAppointments === totalAppointments ? '✓ completed' : 'completed so far'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Next Appointment - Main Focus */}
      {nextAppointment && nextAppointment.status === 'BOOKED' ? (
        <Card className="border-slate-300 bg-gradient-to-br from-slate-50 to-slate-50/50 dark:border-slate-600 dark:from-slate-800 dark:to-slate-900">
          <CardHeader>
            <CardTitle className="text-2xl">Next Appointment</CardTitle>
            <CardDescription>Your upcoming patient visit</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 lg:grid-cols-5">
              {/* Appointment Details - Left Side */}
              <div className="space-y-6 lg:col-span-4">
                {/* Patient & Time Info */}
                <div className="grid gap-6 sm:grid-cols-2">
                  {/* Patient Info */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Patient Name</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                      {nextAppointment.patientName || 'Unknown Patient'}
                    </p>
                  </div>

                  {/* Time & Status Info */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Scheduled Time</p>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                      {nextAppointment.timeSlot}
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="flex items-center gap-3 rounded-lg bg-blue-50 px-4 py-3 dark:bg-blue-900/20">
                  <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                    Waiting
                  </Badge>
                  <span className="text-sm text-slate-600 dark:text-slate-400">Ready for your attention</span>
                </div>
              </div>

              {/* Action Buttons - Right Side Vertical Stack */}
              <div className="flex flex-col gap-3 lg:col-span-1">
                <Button
                  onClick={() => updateStatus.mutate({ appointmentId: nextAppointment.id, status: 'IN_PROGRESS' })}
                  disabled={updateStatus.isPending}
                  className="h-auto flex-col bg-emerald-600 py-4 hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                >
                  <span className="text-base font-semibold">Start</span>
                  <span className="text-xs opacity-90">Begin visit</span>
                </Button>
                <Button
                  onClick={() => updateStatus.mutate({ appointmentId: nextAppointment.id, status: 'COMPLETED' })}
                  disabled={updateStatus.isPending}
                  variant="secondary"
                  className="h-auto flex-col py-4"
                >
                  <span className="text-base font-semibold">Complete</span>
                  <span className="text-xs opacity-90">Mark done</span>
                </Button>
                <Button
                  onClick={() => updateStatus.mutate({ appointmentId: nextAppointment.id, status: 'NO_SHOW' })}
                  disabled={updateStatus.isPending}
                  variant="destructive"
                  className="h-auto flex-col py-4"
                >
                  <span className="text-base font-semibold">No-show</span>
                  <span className="text-xs opacity-90">Didn't come</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed border-slate-300 dark:border-slate-600">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-xl font-semibold text-slate-600 dark:text-slate-400">No upcoming appointments</p>
            <p className="mt-2 text-slate-600 dark:text-slate-400">All scheduled appointments have been completed or rescheduled</p>
          </CardContent>
        </Card>
      )}

      {/* Daily Summary */}
      <Card className="border-slate-200 bg-gradient-to-br from-white via-slate-50 to-slate-100 dark:border-slate-700 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900">
        <CardHeader>
          <CardTitle className="text-2xl">Today's Summary</CardTitle>
          <CardDescription>Quick overview of your day</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            {/* Completed Card */}
            <div className="space-y-3 rounded-lg bg-white px-4 py-6 dark:bg-slate-700/40">
              <p className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">✓ Completed</p>
              <p className="text-5xl font-bold text-emerald-600 dark:text-emerald-400">{completedAppointments}</p>
              <div className="pt-2">
                <div className="h-1 w-full rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                  <div
                    className="h-full rounded-full bg-emerald-600"
                    style={{ width: `${totalAppointments > 0 ? (completedAppointments / totalAppointments) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">appointments finished today</p>
            </div>

            {/* Remaining Card */}
            <div className="space-y-3 rounded-lg bg-white px-4 py-6 dark:bg-slate-700/40">
              <p className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">⏳ Remaining</p>
              <p className="text-5xl font-bold text-amber-600 dark:text-amber-400">{totalAppointments - completedAppointments}</p>
              <div className="pt-2">
                <div className="h-1 w-full rounded-full bg-amber-100 dark:bg-amber-900/30">
                  <div
                    className="h-full rounded-full bg-amber-600"
                    style={{ width: `${totalAppointments > 0 ? ((totalAppointments - completedAppointments) / totalAppointments) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">still to go today</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
