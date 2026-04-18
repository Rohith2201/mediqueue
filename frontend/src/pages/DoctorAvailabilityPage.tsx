import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, Plus, Trash2, Calendar, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';
import type { AvailabilitySlot, Doctor } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

export function DoctorAvailabilityPage() {
  const today = useMemo(() => new Date().toISOString().split('T')[0] ?? '', []);
  const qc = useQueryClient();
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');

  const me = useQuery({
    queryKey: ['doctor-me'],
    queryFn: async () => (await api.get<Doctor>('/api/doctors/me')).data,
  });

  const doctorId = me.data?.id;

  const availability = useQuery({
    queryKey: ['doctor-availability', doctorId, date],
    enabled: Boolean(doctorId),
    queryFn: async () => (await api.get<AvailabilitySlot[]>(`/api/doctors/${doctorId}/availability?date=${date}`)).data,
  });

  const saveAvailability = useMutation({
    mutationFn: async (slots: AvailabilitySlot[]) => {
      if (!doctorId) return;
      return api.put(`/api/doctors/${doctorId}/availability?date=${date}`, slots);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['doctor-availability', doctorId, date] });
    },
  });

  const addSlot = () => {
    if (!startTime || !endTime || startTime >= endTime) {
      return;
    }
    const newSlot = {
      startTime: `${startTime}:00`,
      endTime: `${endTime}:00`,
    };
    const updatedSlots = [...(availability.data ?? []), newSlot];
    saveAvailability.mutate(updatedSlots);
    setStartTime('09:00');
    setEndTime('17:00');
  };

  const removeSlot = (indexToRemove: number) => {
    const updatedSlots = (availability.data ?? []).filter((_, idx) => idx !== indexToRemove);
    saveAvailability.mutate(updatedSlots);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const totalHours = (availability.data ?? []).reduce((sum, slot) => {
    const [startHour, startMin] = slot.startTime.split(':').map(Number);
    const [endHour, endMin] = slot.endTime.split(':').map(Number);
    const startInMinutes = startHour * 60 + startMin;
    const endInMinutes = endHour * 60 + endMin;
    return sum + (endInMinutes - startInMinutes) / 60;
  }, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Availability Management</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">Set your working hours and booking windows</p>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Slots</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{availability.data?.length ?? 0}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Available time windows</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Hours</p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{totalHours.toFixed(1)}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Hours available today</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-teal-50/50 to-transparent dark:from-teal-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Date</p>
              <p className="text-lg font-bold text-teal-600 dark:text-cyan-400">{formatDate(date).split(',')[0]}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{formatDate(date).split(',')[1]}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add New Slot */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add Availability Window
          </CardTitle>
          <CardDescription>Set a time range when patients can book appointments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Date Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Select Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Time Range */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">End Time</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Duration Display */}
            {startTime && endTime && startTime < endTime && (
              <div className="bg-teal-50 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800/50 rounded-lg p-3">
                <p className="text-sm font-medium text-teal-700 dark:text-teal-300">
                  Duration: {Math.round(((new Date(`2000-01-01 ${endTime}`).getTime() - new Date(`2000-01-01 ${startTime}`).getTime()) / (1000 * 60)))} minutes
                </p>
              </div>
            )}

            {/* Add Button */}
            <Button
              onClick={addSlot}
              disabled={!startTime || !endTime || startTime >= endTime || saveAvailability.isPending}
              className="w-full gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Availability Window
            </Button>

            {startTime >= endTime && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/50 rounded-lg p-3 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                <p className="text-sm text-red-700 dark:text-red-300">Start time must be before end time</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Current Availability */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg">Available Windows for {formatDate(date)}</CardTitle>
          <CardDescription>Your scheduled booking slots for this day</CardDescription>
        </CardHeader>
        <CardContent>
          {availability.isLoading ? (
            <div className="text-center py-12">
              <Clock className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-4 animate-spin" />
              <p className="text-slate-600 dark:text-slate-400">Loading availability...</p>
            </div>
          ) : (availability.data?.length ?? 0) === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <p className="text-slate-600 dark:text-slate-400 font-medium">No availability windows set</p>
              <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">Add a time window above to make this date available for bookings</p>
            </div>
          ) : (
            <div className="space-y-3">
              {availability.data?.map((slot, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-teal-100 dark:bg-teal-900/30">
                      <Clock className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {slot.startTime.slice(0, 5)} - {slot.endTime.slice(0, 5)}
                        </p>
                        <Badge variant="secondary">
                          {Math.round(
                            ((new Date(`2000-01-01 ${slot.endTime}`).getTime() -
                              new Date(`2000-01-01 ${slot.startTime}`).getTime()) /
                              (1000 * 60))
                          )}{' '}
                          min
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {formatDate(date)}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => removeSlot(index)}
                    variant="destructive"
                    size="sm"
                    disabled={saveAvailability.isPending}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            About Availability
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <p>• Set your working hours to allow patients to book appointments</p>
          <p>• You can have multiple time windows throughout the day</p>
          <p>• Changes take effect immediately for future bookings</p>
          <p>• Remove slots if you need to take breaks or handle emergencies</p>
        </CardContent>
      </Card>
    </div>
  );
}
