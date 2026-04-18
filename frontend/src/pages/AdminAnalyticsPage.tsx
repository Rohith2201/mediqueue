import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Progress } from '../components/ui/progress';
import { TrendingUp, Calendar, CheckCircle2, Clock, XCircle } from 'lucide-react';

interface Appointment {
  id: number;
  appointmentDate: string;
  timeSlot: string;
  status: string;
  doctor: { name: string; specialty: string };
}

export function AdminAnalyticsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get<Appointment[]>('/api/appointments/all');
      setAppointments(data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalAppointments = appointments.length;
  const completedAppointments = appointments.filter((a) => a.status === 'COMPLETED').length;
  const bookedAppointments = appointments.filter((a) => a.status === 'BOOKED').length;
  const inProgressAppointments = appointments.filter((a) => a.status === 'IN_PROGRESS').length;
  const cancelledAppointments = appointments.filter((a) => a.status === 'CANCELLED').length;
  const completionRate = totalAppointments > 0 ? (completedAppointments / totalAppointments) * 100 : 0;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />;
      case 'BOOKED':
        return <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
      case 'IN_PROGRESS':
        return <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />;
      case 'CANCELLED':
        return <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-300 border-green-200 dark:border-green-800/50';
      case 'BOOKED':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300 border-blue-200 dark:border-blue-800/50';
      case 'IN_PROGRESS':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300 border-amber-200 dark:border-amber-800/50';
      case 'CANCELLED':
        return 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300 border-red-200 dark:border-red-800/50';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center">
            <TrendingUp className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Hospital Analytics</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">Real-time insights and performance metrics</p>
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* Total */}
        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total</p>
                <Calendar className="h-4 w-4 text-slate-400" />
              </div>
              <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{totalAppointments}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">All appointments</p>
            </div>
          </CardContent>
        </Card>

        {/* Completed */}
        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Completed</p>
                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{completedAppointments}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{((completedAppointments / totalAppointments) * 100).toFixed(1)}% of total</p>
            </div>
          </CardContent>
        </Card>

        {/* Booked */}
        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Booked</p>
                <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{bookedAppointments}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{((bookedAppointments / totalAppointments) * 100).toFixed(1)}% of total</p>
            </div>
          </CardContent>
        </Card>

        {/* In Progress */}
        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-amber-50/50 to-transparent dark:from-amber-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">In Progress</p>
                <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
              <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{inProgressAppointments}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{((inProgressAppointments / totalAppointments) * 100).toFixed(1)}% of total</p>
            </div>
          </CardContent>
        </Card>

        {/* Cancelled */}
        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-red-50/50 to-transparent dark:from-red-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Cancelled</p>
                <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
              </div>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">{cancelledAppointments}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{((cancelledAppointments / totalAppointments) * 100).toFixed(1)}% of total</p>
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
              <p className="text-sm text-slate-600 dark:text-slate-400">Success Ratio</p>
              <p className="text-4xl font-bold text-slate-900 dark:text-slate-100">{completionRate.toFixed(1)}%</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-600 dark:text-slate-400">{completedAppointments} of {totalAppointments}</p>
            </div>
          </div>
          <Progress value={completionRate} className="h-2" />
        </CardContent>
      </Card>

      {/* Status Breakdown */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Breakdown Chart */}
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: 'Completed', value: completedAppointments, color: 'bg-green-600', icon: CheckCircle2 },
              { label: 'Booked', value: bookedAppointments, color: 'bg-blue-600', icon: Calendar },
              { label: 'In Progress', value: inProgressAppointments, color: 'bg-amber-600', icon: Clock },
              { label: 'Cancelled', value: cancelledAppointments, color: 'bg-red-600', icon: XCircle },
            ].map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <item.icon className="h-4 w-4" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  <span className="text-sm font-semibold">{item.value}</span>
                </div>
                <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color}`}
                    style={{ width: totalAppointments > 0 ? `${(item.value / totalAppointments) * 100}%` : '0%' }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Stats Summary */}
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Performance Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <span className="text-sm text-slate-600 dark:text-slate-400">Success Rate</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">{completionRate.toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <span className="text-sm text-slate-600 dark:text-slate-400">Average Completion</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">{completedAppointments}/{totalAppointments}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <span className="text-sm text-slate-600 dark:text-slate-400">Pending (Booked)</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">{bookedAppointments}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <span className="text-sm text-slate-600 dark:text-slate-400">Active Now</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">{inProgressAppointments}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Appointments Table */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg">Recent Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="space-y-2">
              {isLoading ? (
                <p className="text-center text-slate-600 dark:text-slate-400 py-8">Loading...</p>
              ) : appointments.length === 0 ? (
                <p className="text-center text-slate-600 dark:text-slate-400 py-8">No appointments found</p>
              ) : (
                <div className="overflow-x-auto">
                  <div className="space-y-2">
                    {appointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <div className="flex items-center justify-center">
                            {getStatusIcon(apt.status)}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-slate-900 dark:text-slate-100">{apt.doctor.name}</p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">{apt.doctor.specialty}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{formatDate(apt.appointmentDate)}</p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">{apt.timeSlot}</p>
                          </div>
                        </div>
                        <Badge className={`${getStatusBadgeColor(apt.status)} border`}>
                          {apt.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>
            <TabsContent value="completed" className="space-y-2">
              {isLoading ? (
                <p className="text-center text-slate-600 dark:text-slate-400 py-8">Loading...</p>
              ) : appointments.filter((a) => a.status === 'COMPLETED').length === 0 ? (
                <p className="text-center text-slate-600 dark:text-slate-400 py-8">No completed appointments</p>
              ) : (
                <div className="overflow-x-auto">
                  <div className="space-y-2">
                    {appointments
                      .filter((a) => a.status === 'COMPLETED')
                      .map((apt) => (
                        <div
                          key={apt.id}
                          className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          <div className="flex items-center gap-4 flex-1">
                            <div className="flex items-center justify-center">
                              {getStatusIcon(apt.status)}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-slate-900 dark:text-slate-100">{apt.doctor.name}</p>
                              <p className="text-xs text-slate-600 dark:text-slate-400">{apt.doctor.specialty}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{formatDate(apt.appointmentDate)}</p>
                              <p className="text-xs text-slate-600 dark:text-slate-400">{apt.timeSlot}</p>
                            </div>
                          </div>
                          <Badge className={`${getStatusBadgeColor(apt.status)} border`}>
                            {apt.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
