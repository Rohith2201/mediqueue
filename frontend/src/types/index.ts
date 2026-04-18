export type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN';

export interface AuthUser {
  token: string;
  fullName: string;
  email: string;
  role: Role;
}

export interface Doctor {
  id: number;
  name: string;
  specialty: string;
  averageConsultationMinutes: number;
  workingHours: string;
  delayMinutes: number;
}

export interface Appointment {
  id: number;
  appointmentDate: string;
  timeSlot: string;
  status: 'BOOKED' | 'IN_PROGRESS' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED';
  patientName?: string;
  doctor: Doctor;
}

export interface QueueItem {
  appointmentId: number;
  patientName: string;
  timeSlot: string;
  status: string;
  queuePosition: number;
  estimatedWaitMinutes: number;
}

export interface QueueSnapshot {
  doctorId: number;
  date: string;
  averageConsultationMinutes: number;
  delayMinutes: number;
  items: QueueItem[];
}

export interface AvailabilitySlot {
  startTime: string;
  endTime: string;
}
