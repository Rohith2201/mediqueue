import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, AlertCircle, Zap, TrendingUp, Clock } from 'lucide-react';
import { api } from '../lib/api';
import type { Doctor, QueueSnapshot } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';

interface QueueItem {
  appointmentId: number;
  patientName: string;
  position: number;
  estimatedWaitTime: number;
  status: string;
}

export function DoctorLiveQueuePage() {
  const today = useMemo(() => new Date().toISOString().split('T')[0] ?? '', []);
  const [date, setDate] = useState(today);

  const me = useQuery({
    queryKey: ['doctor-me'],
    queryFn: async () => (await api.get<Doctor>('/api/doctors/me')).data,
  });

  const doctorId = me.data?.id;

  const queue = useQuery({
    queryKey: ['doctor-queue', doctorId, date],
    enabled: Boolean(doctorId),
    queryFn: async () => (await api.get<QueueSnapshot>(`/api/queue/${doctorId}?date=${date}`)).data,
    refetchInterval: 5_000,
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  const queueItems = (queue.data?.items ?? []) as unknown as QueueItem[];
  const totalInQueue = queueItems.length;
  const averageWaitTime = queue.data?.averageWaitingMinutes ?? 0;
  const totalServed = (queue.data?.items ?? []).filter((item: any) => item.status === 'COMPLETED').length;

  const getPositionColor = (position: number) => {
    if (position === 1) return 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800/50';
    if (position <= 3) return 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/50';
    if (position <= 5) return 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/50';
    return 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700';
  };

  const getPositionBadge = (position: number) => {
    if (position === 1)
      return 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-300 border-green-200 dark:border-green-800/50';
    if (position <= 3)
      return 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300 border-blue-200 dark:border-blue-800/50';
    if (position <= 5)
      return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300 border-amber-200 dark:border-amber-800/50';
    return 'bg-slate-50 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300 border-slate-200 dark:border-slate-700';
  };

  const getLongWaitCount = () => {
    return queueItems.filter((item) => item.estimatedWaitTime > 30).length;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Live Queue Management</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">Real-time patient queue status and wait times</p>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Current Queue</p>
                <Users className="h-5 w-5 text-slate-400" />
              </div>
              <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{totalInQueue}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Patients waiting</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Avg Wait Time</p>
                <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{averageWaitTime}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Minutes</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Served Today</p>
                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{totalServed}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Completed visits</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-amber-50/50 to-transparent dark:from-amber-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Long Waits</p>
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{getLongWaitCount()}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">&gt; 30 minutes</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Queue Efficiency */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg">Queue Efficiency</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Queue Flow</span>
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {totalInQueue === 0 ? 'Empty' : `${Math.max(0, 100 - (averageWaitTime * 5))}%`}
              </span>
            </div>
            <Progress value={Math.max(0, 100 - (averageWaitTime * 5))} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Queue List */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <div className="space-y-4">
            <CardTitle className="text-lg">Queue for {formatDate(date)}</CardTitle>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          {queue.isLoading ? (
            <div className="text-center py-16">
              <Zap className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-4 animate-pulse" />
              <p className="text-slate-600 dark:text-slate-400">Loading live queue...</p>
            </div>
          ) : totalInQueue === 0 ? (
            <div className="text-center py-16">
              <Users className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <p className="text-slate-600 dark:text-slate-400 font-medium">Queue is Empty</p>
              <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">No patients waiting at this time</p>
            </div>
          ) : (
            <div className="space-y-3">
              {queueItems.map((item, index) => (
                <div
                  key={item.appointmentId}
                  className={`border rounded-lg p-4 space-y-3 ${getPositionColor(item.position)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      {/* Position Badge */}
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white dark:bg-slate-800 shadow-sm">
                        <span className="text-xl font-bold text-slate-900 dark:text-slate-100">
                          {item.position}
                        </span>
                      </div>

                      {/* Patient Info */}
                      <div className="flex-1 pt-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            {item.patientName}
                          </p>
                          <Badge className={getPositionBadge(item.position)}>
                            Position #{item.position}
                          </Badge>
                        </div>
                        <div className="mt-2 space-y-1">
                          <p className="text-sm text-slate-700 dark:text-slate-300">
                            Estimated wait: <span className="font-semibold">{item.estimatedWaitTime} min</span>
                          </p>
                          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                            <Zap className="h-3 w-3" />
                            Status: {item.status}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Visual Indicator */}
                    <div className="text-right pt-1">
                      {item.position === 1 && (
                        <div className="flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-semibold">
                          <Zap className="h-3 w-3" />
                          NEXT
                        </div>
                      )}
                      {item.position > 5 && (
                        <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          {item.position - 1} ahead
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {item.position <= 3 && (
                    <div className="pt-2 border-t border-current border-opacity-10">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-600 dark:text-slate-400">Wait Progress</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {Math.min(100, Math.round((item.estimatedWaitTime / 60) * 100))}%
                        </span>
                      </div>
                      <Progress value={Math.min(100, Math.round((item.estimatedWaitTime / 60) * 100))} className="h-2" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Queue Stats */}
      {totalInQueue > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Distribution */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg">Queue Distribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-700 dark:text-slate-300">Position 1-3 (High Priority)</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {queueItems.filter((i) => i.position <= 3).length}
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{
                      width: `${Math.min(100, (queueItems.filter((i) => i.position <= 3).length / totalInQueue) * 100)}%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-700 dark:text-slate-300">Position 4-6 (Medium)</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {queueItems.filter((i) => i.position > 3 && i.position <= 6).length}
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{
                      width: `${Math.min(100, (queueItems.filter((i) => i.position > 3 && i.position <= 6).length / totalInQueue) * 100)}%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-700 dark:text-slate-300">Position 7+ (Lower Priority)</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {queueItems.filter((i) => i.position > 6).length}
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-amber-600 h-2 rounded-full"
                    style={{
                      width: `${Math.min(100, (queueItems.filter((i) => i.position > 6).length / totalInQueue) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Time Estimates */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg">Wait Time Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/50 rounded-lg p-3">
                <p className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1">Shortest Wait</p>
                <p className="text-lg font-bold text-blue-900 dark:text-blue-100">
                  {queueItems.length > 0 ? Math.min(...queueItems.map((i) => i.estimatedWaitTime)) : 0} min
                </p>
              </div>
              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 rounded-lg p-3">
                <p className="text-xs font-medium text-amber-700 dark:text-amber-300 mb-1">Average Wait</p>
                <p className="text-lg font-bold text-amber-900 dark:text-amber-100">{averageWaitTime} min</p>
              </div>
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/50 rounded-lg p-3">
                <p className="text-xs font-medium text-red-700 dark:text-red-300 mb-1">Longest Wait</p>
                <p className="text-lg font-bold text-red-900 dark:text-red-100">
                  {queueItems.length > 0 ? Math.max(...queueItems.map((i) => i.estimatedWaitTime)) : 0} min
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
