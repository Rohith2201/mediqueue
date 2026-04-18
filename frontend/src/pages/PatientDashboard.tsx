import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { QueueCard } from '../components/QueueCard';
import { useQueueLive } from '../hooks/useQueueLive';
import type { Appointment, AvailabilitySlot, Doctor, QueueSnapshot } from '../types';
import { DashboardCard, MetricCard, SectionHeader, StatusPill } from '../components/ui/DashboardPrimitives';

function buildTimeSlots(ranges: AvailabilitySlot[], intervalMinutes: number): string[] {
  const allSlots: string[] = [];

  for (const range of ranges) {
    const [startHour, startMinute] = range.startTime.split(':').map(Number);
    const [endHour, endMinute] = range.endTime.split(':').map(Number);

    const startTotal = (startHour * 60) + startMinute;
    const endTotal = (endHour * 60) + endMinute;

    for (let t = startTotal; t < endTotal; t += intervalMinutes) {
      const hh = String(Math.floor(t / 60)).padStart(2, '0');
      const mm = String(t % 60).padStart(2, '0');
      allSlots.push(`${hh}:${mm}:00`);
    }
  }

  return Array.from(new Set(allSlots));
}

export function PatientDashboard() {
  const today = useMemo(() => new Date().toISOString().split('T')[0] ?? '', []);
  const qc = useQueryClient();
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedTime, setSelectedTime] = useState<string>('');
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

  const availability = useQuery({
    queryKey: ['doctor-availability', selectedDoctorId, selectedDate],
    enabled: Boolean(selectedDoctorId),
    queryFn: async () => (
      await api.get<AvailabilitySlot[]>(`/api/doctors/${selectedDoctorId}/availability?date=${selectedDate}`)
    ).data,
  });

  const selectedDoctor = doctors.data?.find((doctor) => doctor.id === selectedDoctorId);
  const bookableSlots = useMemo(
    () => buildTimeSlots(availability.data ?? [], selectedDoctor?.averageConsultationMinutes ?? 15),
    [availability.data, selectedDoctor?.averageConsultationMinutes],
  );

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
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['patient-history'] }),
        qc.invalidateQueries({ queryKey: ['patient-queue'] }),
      ]);
    },
  });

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
            }}
          />

          <button
            disabled={!selectedDoctorId || !selectedTime || bookingMutation.isPending}
            onClick={() => bookingMutation.mutate()}
            className="rounded-xl bg-teal-600 px-4 py-2 font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {bookingMutation.isPending ? 'Booking...' : 'Book Now'}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {bookableSlots.map((slot) => (
            <button
              key={slot}
              onClick={() => setSelectedTime(slot)}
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

        {bookingMutation.isError && (
          <p className="mt-3 text-sm text-red-600">Booking failed. Please try another time slot.</p>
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
            <li key={a.id} className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/80">
              {a.appointmentDate} • {a.timeSlot} • {a.doctor.name} • {a.status}
            </li>
          ))}
        </ul>
      </DashboardCard>
    </div>
  );
}
