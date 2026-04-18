import { useMemo, useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Calendar, Clock, User, CheckCircle2, Play, XCircle, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';
import type { Appointment, Doctor } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

interface AppointmentWithPatient extends Appointment {
  patientName?: string;
  patientEmail?: string;
}

export function DoctorDailyAppointmentsPage() {
  const today = useMemo(() => new Date().toISOString().split('T')[0] ?? '', []);
  const qc = useQueryClient();
  const [date, setDate] = useState(today);
  const [statusFilter, setStatusFilter] = useState<Appointment['status'] | 'ALL'>('ALL');

  const me = useQuery({
    queryKey: ['doctor-me'],
    queryFn: async () => (await api.get<Doctor>('/api/doctors/me')).data,
  });

  const doctorId = me.data?.id;

  const appointments = useQuery({
    queryKey: ['doctor-daily', doctorId, date],
    enabled: Boolean(doctorId),
    queryFn: async () => (await api.get<AppointmentWithPatient[]>(`/api/appointments/doctor/${doctorId}/daily?date=${date}`)).data,
    refetchInterval: 10_000,
  });

  const setStatus = useMutation({
    mutationFn: async ({ appointmentId, status }: { appointmentId: number; status: string }) => {
      return api.patch(`/api/appointments/${appointmentId}/status?status=${status}`);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['doctor-daily', doctorId, date] });
    },
  });

  const totalAppointments = appointments.data?.length ?? 0;
  const completedAppointments = appointments.data?.filter((a) => a.status === 'COMPLETED').length ?? 0;
  const inProgressAppointments = appointments.data?.filter((a) => a.status === 'IN_PROGRESS').length ?? 0;
  const bookedAppointments = appointments.data?.filter((a) => a.status === 'BOOKED').length ?? 0;
  const noShowAppointments = appointments.data?.filter((a) => a.status === 'NO_SHOW').length ?? 0;
  const completionRate = totalAppointments > 0 ? Math.round((completedAppointments / totalAppointments) * 100) : 0;

  const filteredAppointments =
    statusFilter === 'ALL'
      ? appointments.data ?? []
      : (appointments.data ?? []).filter((appointment) => appointment.status === statusFilter);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />;
      case 'IN_PROGRESS':
        return <Play className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
      case 'BOOKED':
        return <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />;
      case 'NO_SHOW':
        return <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />;
      default:
        return <AlertCircle className="h-5 w-5 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800/50';
      case 'IN_PROGRESS':
        return 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/50';
      case 'BOOKED':
        return 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/50';
      case 'NO_SHOW':
        return 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800/50';
      default:
        return 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-300 border-green-200 dark:border-green-800/50';
      case 'IN_PROGRESS':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300 border-blue-200 dark:border-blue-800/50';
      case 'BOOKED':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300 border-amber-200 dark:border-amber-800/50';
      case 'NO_SHOW':
        return 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300 border-red-200 dark:border-red-800/50';
      default:
        return 'bg-slate-50 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center">
            <Calendar className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Daily Appointments</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">Track and manage today's patient visits</p>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{totalAppointments}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Today's appointments</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Completed</p>
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{completedAppointments}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{completionRate}% done</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">In Progress</p>
                <Play className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{inProgressAppointments}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Currently ongoing</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-amber-50/50 to-transparent dark:from-amber-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Booked</p>
                <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{bookedAppointments}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Waiting to start</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-red-50/50 to-transparent dark:from-red-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No-show</p>
                <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">{noShowAppointments}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Missed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Completion Rate */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg">Completion Rate</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Progress</p>
              <p className="text-4xl font-bold text-slate-900 dark:text-slate-100">{completionRate}%</p>
            </div>
            <div className="text-right text-sm">
              <p className="text-slate-600 dark:text-slate-400">{completedAppointments} completed</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">of {totalAppointments}</p>
            </div>
          </div>
          <Progress value={completionRate} className="h-3" />
        </CardContent>
      </Card>

      {/* Appointments List */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <div className="space-y-4">
            <CardTitle className="text-lg">Appointments for {formatDate(date)}</CardTitle>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
              <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                <TabsList>
                  <TabsTrigger value="ALL">All</TabsTrigger>
                  <TabsTrigger value="BOOKED">Booked</TabsTrigger>
                  <TabsTrigger value="IN_PROGRESS">In Progress</TabsTrigger>
                  <TabsTrigger value="COMPLETED">Completed</TabsTrigger>
                  <TabsTrigger value="NO_SHOW">No-show</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {appointments.isLoading ? (
            <div className="text-center py-12">
              <Clock className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-4 animate-spin" />
              <p className="text-slate-600 dark:text-slate-400">Loading appointments...</p>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <p className="text-slate-600 dark:text-slate-400">No appointments found for this filter</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className={`border rounded-lg p-4 space-y-3 ${getStatusColor(appointment.status)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      {getStatusIcon(appointment.status)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                            {appointment.timeSlot}
                          </p>
                          <Badge className={getStatusBadgeColor(appointment.status)}>
                            {appointment.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                            <User className="h-4 w-4" />
                            <span className="font-medium">{appointment.patientName || 'Patient'}</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {appointment.appointmentDate}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-current border-opacity-10">
                    {appointment.status !== 'COMPLETED' && appointment.status !== 'NO_SHOW' && (
                      <>
                        {appointment.status !== 'IN_PROGRESS' && (
                          <Button
                            onClick={() =>
                              setStatus.mutate({ appointmentId: appointment.id, status: 'IN_PROGRESS' })
                            }
                            size="sm"
                            className="gap-2"
                            disabled={setStatus.isPending}
                          >
                            <Play className="h-4 w-4" />
                            Start Visit
                          </Button>
                        )}
                        <Button
                          onClick={() =>
                            setStatus.mutate({ appointmentId: appointment.id, status: 'COMPLETED' })
                          }
                          size="sm"
                          variant="secondary"
                          className="gap-2"
                          disabled={setStatus.isPending}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Complete
                        </Button>
                        <Button
                          onClick={() =>
                            setStatus.mutate({ appointmentId: appointment.id, status: 'NO_SHOW' })
                          }
                          size="sm"
                          variant="destructive"
                          className="gap-2"
                          disabled={setStatus.isPending}
                        >
                          <XCircle className="h-4 w-4" />
                          Mark No-show
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
