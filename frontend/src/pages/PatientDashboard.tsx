import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { QueueCard } from '../components/QueueCard';
import { useQueueLive } from '../hooks/useQueueLive';
import type { Appointment, Doctor, QueueSnapshot } from '../types';
import { DashboardCard, MetricCard, SectionHeader, StatusPill } from '../components/ui/DashboardPrimitives';

interface HoldResponse {
  doctorId: number;
  appointmentDate: string;
  timeSlot: string;
  expiresAt: string;
}

interface RebookOption {
  appointmentDate: string;
  timeSlot: string;
}

interface RebookOptionsResponse {
  doctorId: number;
  doctorName: string;
  options: RebookOption[];
}

export function PatientDashboard() {
  const today = useMemo(() => new Date().toISOString().split('T')[0] ?? '', []);
  const qc = useQueryClient();
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [holdExpiresAt, setHoldExpiresAt] = useState<string | null>(null);
  const [holdSecondsLeft, setHoldSecondsLeft] = useState<number>(0);
  const [actionError, setActionError] = useState<string>('');
  const queueQueryKey = ['patient-queue', selectedDoctorId, selectedDate] as const;

  const doctors = useQuery({
    queryKey: ['doctors'],
    queryFn: async () => (await api.get<Doctor[]>('/api/doctors')).data,
  });

  useEffect(() => {
    if (!selectedDoctorId && doctors.data && doctors.data.length > 0) {
      setSelectedDoctorId(doctors.data[0].id);
    }
  }, [doctors.data, selectedDoctorId]);

  const appointments = useQuery({
    queryKey: ['patient-history'],
    queryFn: async () => (await api.get<Appointment[]>('/api/appointments/history')).data,
  });

  const availableTimes = useQuery({
    queryKey: ['doctor-available-times', selectedDoctorId, selectedDate],
    enabled: Boolean(selectedDoctorId),
    queryFn: async () => (
      await api.get<string[]>(`/api/doctors/${selectedDoctorId}/available-times?date=${selectedDate}`)
    ).data,
  });

  const bookableSlots = availableTimes.data ?? [];

  useEffect(() => {
    if (!selectedTime) {
      return;
    }
    const isHeldCurrent = holdExpiresAt && holdSecondsLeft > 0;
    if (!isHeldCurrent && !bookableSlots.includes(selectedTime)) {
      setSelectedTime('');
    }
  }, [bookableSlots, selectedTime, holdExpiresAt, holdSecondsLeft]);

  useEffect(() => {
    if (!holdExpiresAt) {
      setHoldSecondsLeft(0);
      return;
    }

    const tick = () => {
      const seconds = Math.max(0, Math.floor((new Date(holdExpiresAt).getTime() - Date.now()) / 1000));
      setHoldSecondsLeft(seconds);
      if (seconds === 0) {
        setHoldExpiresAt(null);
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [holdExpiresAt]);

  const queue = useQuery({
    queryKey: queueQueryKey,
    enabled: Boolean(selectedDoctorId),
    queryFn: async () => (await api.get<QueueSnapshot>(`/api/queue/${selectedDoctorId}?date=${selectedDate}`)).data,
    refetchInterval: 10_000,
  });

  useQueueLive({
    doctorId: selectedDoctorId ?? 1,
    date: selectedDate,
    queryKey: queueQueryKey,
  });

  const bookingMutation = useMutation({
    mutationFn: async () => api.post('/api/appointments', {
      doctorId: selectedDoctorId,
      appointmentDate: selectedDate,
      timeSlot: selectedTime,
    }),
    onSuccess: async () => {
      setSelectedTime('');
      setHoldExpiresAt(null);
      setActionError('');
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['patient-history'] }),
        qc.invalidateQueries({ queryKey: ['patient-queue'] }),
        qc.invalidateQueries({ queryKey: ['doctor-available-times', selectedDoctorId, selectedDate] }),
      ]);
    },
    onError: (error: any) => {
      setActionError(error?.response?.data?.error ?? 'Booking failed. Please try another slot.');
    },
  });

  const holdMutation = useMutation({
    mutationFn: async (slot: string) => (
      await api.post<HoldResponse>('/api/appointments/holds', {
        doctorId: selectedDoctorId,
        appointmentDate: selectedDate,
        timeSlot: slot,
      })
    ).data,
    onSuccess: (data) => {
      setSelectedTime(data.timeSlot);
      setHoldExpiresAt(data.expiresAt);
      setActionError('');
    },
    onError: (error: any) => {
      setActionError(error?.response?.data?.error ?? 'Could not hold the selected slot.');
    },
  });

  const rebookMutation = useMutation({
    mutationFn: async (appointmentId: number) => (
      await api.get<RebookOptionsResponse>(`/api/appointments/${appointmentId}/rebook-options`)
    ).data,
    onSuccess: async (data) => {
      const nearest = data.options[0];
      if (!nearest) {
        setActionError('No nearby slots found for rebooking.');
        return;
      }

      setSelectedDoctorId(data.doctorId);
      setSelectedDate(nearest.appointmentDate);

      const held = await api.post<HoldResponse>('/api/appointments/holds', {
        doctorId: data.doctorId,
        appointmentDate: nearest.appointmentDate,
        timeSlot: nearest.timeSlot,
      });

      setSelectedTime(held.data.timeSlot);
      setHoldExpiresAt(held.data.expiresAt);
      setActionError('');
      await qc.invalidateQueries({ queryKey: ['doctor-available-times', data.doctorId, nearest.appointmentDate] });
    },
    onError: (error: any) => {
      setActionError(error?.response?.data?.error ?? 'Unable to prepare one-tap rebooking.');
    },
  });

  const holdCountdown = useMemo(() => {
    const mm = String(Math.floor(holdSecondsLeft / 60)).padStart(2, '0');
    const ss = String(holdSecondsLeft % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }, [holdSecondsLeft]);

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          label="Next Appointment"
          value={appointments.data?.[0]?.timeSlot ?? 'No bookings'}
          hint={appointments.data?.[0]?.doctor.name ?? 'No assigned doctor'}
          tone="teal"
        />
        <MetricCard
          label="Queue Position"
          value={queue.data?.items?.[0]?.queuePosition ? `#${queue.data.items[0].queuePosition}` : '-'}
          hint="Live order"
          tone="slate"
        />
        <MetricCard
          label="Estimated Wait"
          value={`${queue.data?.items?.[0]?.estimatedWaitMinutes ?? 0} min`}
          hint="Current estimate"
          tone="orange"
        />
      </section>

      <DashboardCard>
        <SectionHeader
          title="Book Appointment"
          description="Pick a doctor, date, and available slot to confirm your visit."
          action={selectedTime ? <StatusPill label={`Selected ${selectedTime.slice(0, 5)}`} tone="teal" /> : undefined}
        />
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
            value={selectedDoctorId ?? ''}
            onChange={(event) => {
              setSelectedDoctorId(Number(event.target.value));
              setSelectedTime('');
              setHoldExpiresAt(null);
              setActionError('');
            }}
          >
            {(doctors.data ?? []).map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name} ({doctor.specialty})
              </option>
            ))}
          </select>

          <input
            type="date"
            className="rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
            value={selectedDate}
            onChange={(event) => {
              setSelectedDate(event.target.value);
              setSelectedTime('');
              setHoldExpiresAt(null);
              setActionError('');
            }}
          />

          <button
            disabled={!selectedDoctorId || !selectedTime || bookingMutation.isPending || holdSecondsLeft <= 0}
            onClick={() => bookingMutation.mutate()}
            className="rounded-xl bg-teal-600 px-4 py-2 font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {bookingMutation.isPending ? 'Booking...' : 'Book Now'}
          </button>
        </div>

        {holdSecondsLeft > 0 && selectedTime && (
          <p className="mt-3 text-sm text-teal-700 dark:text-teal-400">
            Slot hold active for {holdCountdown}. Complete booking before timer expires.
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {bookableSlots.map((slot) => (
            <button
              key={slot}
              disabled={holdMutation.isPending}
              onClick={() => {
                holdMutation.mutate(slot);
              }}
              className={`rounded-lg border px-3 py-1 text-sm font-medium ${selectedTime === slot
                ? 'border-teal-700 bg-teal-700 text-white'
                : 'border-slate-300 bg-white hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700'}`}
            >
              {slot.slice(0, 5)}
            </button>
          ))}
          {bookableSlots.length === 0 && (
            <p className="text-sm text-slate-600 dark:text-slate-400">No configured availability for this doctor/date.</p>
          )}
        </div>

        {actionError && (
          <p className="mt-3 text-sm text-red-600">{actionError}</p>
        )}
      </DashboardCard>

      <QueueCard snapshot={queue.data} />

      <DashboardCard>
        <SectionHeader
          title="Appointment History"
          description="Your past and upcoming bookings across all doctors."
          action={<StatusPill label={`${appointments.data?.length ?? 0} records`} tone="slate" />}
        />
        <ul className="mt-3 space-y-2 text-sm">
          {appointments.data?.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/80">
              <span>{a.appointmentDate} • {a.timeSlot} • {a.doctor.name} • {a.status}</span>
              {(a.status === 'CANCELLED' || a.status === 'NO_SHOW') && (
                <button
                  onClick={() => rebookMutation.mutate(a.id)}
                  disabled={rebookMutation.isPending}
                  className="rounded-lg bg-amber-600 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                >
                  {rebookMutation.isPending ? 'Preparing...' : 'One-Tap Rebook'}
                </button>
              )}
            </li>
          ))}
        </ul>
      </DashboardCard>
    </div>
  );
}
