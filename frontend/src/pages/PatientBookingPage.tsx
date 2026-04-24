import { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, CheckCircle } from 'lucide-react';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

interface Doctor {
  id: number;
  name: string;
  specialty: string;
  workingHours: string;
  averageConsultationMinutes: number;
}

interface Appointment {
  id: number;
  appointmentDate: string;
  timeSlot: string;
  status: string;
  doctor: { name: string; specialty: string };
}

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

export function PatientBookingPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSlotsLoading, setIsSlotsLoading] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [holdExpiresAt, setHoldExpiresAt] = useState<string | null>(null);
  const [holdSecondsLeft, setHoldSecondsLeft] = useState(0);
  const [isBooking, setIsBooking] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [isRebooking, setIsRebooking] = useState(false);
  const [actionError, setActionError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const fetchAvailableTimes = async () => {
      if (!selectedDoctor || !bookingDate) {
        setAvailableTimes([]);
        setBookingTime('');
        return;
      }

      try {
        setIsSlotsLoading(true);
        const response = await api.get<string[]>(
          `/api/doctors/${selectedDoctor.id}/available-times?date=${bookingDate}`,
        );
        const times = response.data;
        setAvailableTimes(times);
        setBookingTime((current) => (current && times.includes(current) ? current : ''));
      } catch (error) {
        console.error('Failed to fetch available times:', error);
        setAvailableTimes([]);
        setBookingTime('');
      } finally {
        setIsSlotsLoading(false);
      }
    };

    fetchAvailableTimes();
  }, [selectedDoctor, bookingDate]);

  useEffect(() => {
    if (!holdExpiresAt) {
      setHoldSecondsLeft(0);
      return;
    }

    const tick = () => {
      const remaining = Math.max(0, Math.floor((new Date(holdExpiresAt).getTime() - Date.now()) / 1000));
      setHoldSecondsLeft(remaining);
      if (remaining === 0) {
        setHoldExpiresAt(null);
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [holdExpiresAt]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [doctorsRes, appointmentsRes] = await Promise.all([
        api.get<Doctor[]>('/api/doctors'),
        api.get<Appointment[]>('/api/appointments/history'),
      ]);
      setDoctors(doctorsRes.data);
      setAppointments(appointmentsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedDoctor || !bookingDate || !bookingTime) {
      alert('Please select a doctor, date, and time');
      return;
    }

    try {
      setIsBooking(true);
      await api.post('/api/appointments', {
        doctorId: selectedDoctor.id,
        appointmentDate: bookingDate,
        timeSlot: bookingTime,
      });

      setBookingSuccess(true);
      setTimeout(() => {
        setBookingSuccess(false);
        setSelectedDoctor(null);
        setBookingDate('');
        setBookingTime('');
        setAvailableTimes([]);
        setHoldExpiresAt(null);
        setActionError('');
        fetchData();
      }, 2000);
    } catch (error) {
      console.error('Failed to book appointment:', error);
      setActionError('Failed to book appointment. Please try again.');
    } finally {
      setIsBooking(false);
    }
  };

  const holdSlot = async (time: string, doctor = selectedDoctor, date = bookingDate) => {
    if (!doctor || !date || !time) {
      return;
    }

    try {
      setIsHolding(true);
      const response = await api.post<HoldResponse>('/api/appointments/holds', {
        doctorId: doctor.id,
        appointmentDate: date,
        timeSlot: time,
      });

      setBookingTime(response.data.timeSlot);
      setHoldExpiresAt(response.data.expiresAt);
      setActionError('');
    } catch (error: any) {
      console.error('Failed to hold slot:', error);
      setActionError(error?.response?.data?.error ?? 'Could not hold slot. Try another time.');
      setBookingTime('');
      setHoldExpiresAt(null);
    } finally {
      setIsHolding(false);
    }
  };

  const handleOneTapRebook = async (appointmentId: number) => {
    try {
      setIsRebooking(true);
      const optionsRes = await api.get<RebookOptionsResponse>(`/api/appointments/${appointmentId}/rebook-options`);
      const nearest = optionsRes.data.options[0];
      if (!nearest) {
        setActionError('No nearby slots found for rebooking.');
        return;
      }

      const doctor = doctors.find((d) => d.id === optionsRes.data.doctorId) ?? null;
      if (!doctor) {
        setActionError('Selected doctor is not available for rebooking.');
        return;
      }

      setSelectedDoctor(doctor);
      setBookingDate(nearest.appointmentDate);
      await holdSlot(nearest.timeSlot, doctor, nearest.appointmentDate);
    } catch (error: any) {
      console.error('Failed to prepare one-tap rebook:', error);
      setActionError(error?.response?.data?.error ?? 'Could not prepare rebooking.');
    } finally {
      setIsRebooking(false);
    }
  };

  const upcomingAppointments = appointments.filter(
    (a) => a.status === 'BOOKED' && new Date(a.appointmentDate) > new Date()
  );

  const pastAppointments = appointments.filter(
    (a) => a.status === 'COMPLETED' && new Date(a.appointmentDate) <= new Date()
  );

  const rebookableAppointments = appointments.filter(
    (a) => a.status === 'CANCELLED' || a.status === 'NO_SHOW'
  );

  const getMinDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0];
  };

  if (bookingSuccess) {
    return (
      <div className="flex items-center justify-center py-12">
        <Card className="text-center">
          <CardContent className="p-8">
            <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-600 dark:text-green-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">Appointment Booked!</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-2">
              Your appointment with {selectedDoctor?.name} has been confirmed
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-500">
              {bookingDate} at {bookingTime}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Book an Appointment</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Schedule your next medical consultation</p>
      </div>

      <Tabs defaultValue="booking" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="booking">New Appointment</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({upcomingAppointments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="booking" className="mt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Doctor Selection */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Select a Doctor</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <p className="text-slate-600 dark:text-slate-400">Loading doctors...</p>
                  ) : (
                    <div className="space-y-3">
                      {doctors.map((doctor) => (
                        <div
                          key={doctor.id}
                          onClick={() => setSelectedDoctor(doctor)}
                          className={`cursor-pointer rounded-lg border p-4 transition-all ${
                            selectedDoctor?.id === doctor.id
                              ? 'border-teal-500 bg-teal-50 dark:border-cyan-400 dark:bg-cyan-950/20'
                              : 'border-slate-200 hover:border-teal-300 dark:border-slate-700 dark:hover:border-cyan-400'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-slate-900 dark:text-slate-100">{doctor.name}</h3>
                              <p className="mt-1 text-sm font-medium text-teal-700 dark:text-cyan-400">
                                {doctor.specialty}
                              </p>
                              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                                {doctor.workingHours}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-500">
                                ~{doctor.averageConsultationMinutes} min per appointment
                              </p>
                            </div>
                            {selectedDoctor?.id === doctor.id && (
                              <Badge>Selected</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Booking Details */}
            {selectedDoctor && (
              <div>
                <Card className="sticky top-4">
                  <CardHeader>
                    <CardTitle className="text-lg">Booking Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                        {selectedDoctor.name}
                      </p>
                      <Badge variant="outline">{selectedDoctor.specialty}</Badge>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        <Calendar className="mb-1 inline h-4 w-4 mr-1" />
                        Select Date
                      </label>
                      <input
                        type="date"
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        min={getMinDate()}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        <Clock className="mb-1 inline h-4 w-4 mr-1" />
                        Select Time
                      </label>
                      <select
                        value={bookingTime}
                        onChange={(e) => {
                          const time = e.target.value;
                          if (time) {
                            holdSlot(time);
                          }
                        }}
                        disabled={!bookingDate || isSlotsLoading || isHolding || availableTimes.length === 0}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                      >
                        {availableTimes.length === 0 ? (
                          <option value="">{isSlotsLoading ? 'Loading slots...' : 'No slots available'}</option>
                        ) : (
                          availableTimes.map((time) => (
                            <option key={time} value={time}>
                              {time.slice(0, 5)}
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    {holdSecondsLeft > 0 && (
                      <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                        Slot hold active for {String(Math.floor(holdSecondsLeft / 60)).padStart(2, '0')}:{String(holdSecondsLeft % 60).padStart(2, '0')}
                      </p>
                    )}

                    <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-950/20">
                      <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
                        Date: {bookingDate || 'Not selected'}
                      </p>
                      <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
                        Time: {bookingTime}
                      </p>
                    </div>

                    <Button
                      onClick={handleBookAppointment}
                      disabled={!bookingDate || !bookingTime || holdSecondsLeft <= 0 || isBooking}
                      className="w-full gap-2 bg-teal-600 hover:bg-teal-700 dark:bg-cyan-600 dark:hover:bg-cyan-700"
                    >
                      <Plus className="h-4 w-4" />
                      {isBooking ? 'Booking...' : 'Book Appointment'}
                    </Button>
                    {actionError && (
                      <p className="text-xs text-red-600 dark:text-red-400">{actionError}</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="upcoming" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingAppointments.length === 0 ? (
                <p className="text-center text-slate-600 dark:text-slate-400">No upcoming appointments</p>
              ) : (
                <div className="space-y-3">
                  {upcomingAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="flex items-start justify-between rounded-lg border border-slate-200 p-4 dark:border-slate-700"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{apt.doctor.name}</p>
                        <p className="text-sm text-teal-700 dark:text-cyan-400">{apt.doctor.specialty}</p>
                        <div className="mt-2 flex gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <Calendar className="h-4 w-4" />
                          <span>{apt.appointmentDate} {apt.timeSlot}</span>
                        </div>
                      </div>
                      <Badge variant="default">Booked</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Past Appointments */}
      {pastAppointments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Completed Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pastAppointments.slice(0, 5).map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-700"
                >
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-slate-100">{apt.doctor.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-500">{apt.appointmentDate} {apt.timeSlot}</p>
                  </div>
                  <Badge variant="secondary">✓ Completed</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {rebookableAppointments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Rebook Cancelled or No-Show</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {rebookableAppointments.slice(0, 5).map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-700"
                >
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-slate-100">{apt.doctor.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-500">{apt.status} • {apt.appointmentDate} {apt.timeSlot}</p>
                  </div>
                  <Button
                    onClick={() => handleOneTapRebook(apt.id)}
                    disabled={isRebooking}
                    className="bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    {isRebooking ? 'Preparing...' : 'One-Tap Rebook'}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
