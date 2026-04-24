import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit3, Save, X, CheckCircle2, AlertCircle, Stethoscope, Clock, Users } from 'lucide-react';
import { api } from '../lib/api';
import type { Doctor } from '../types';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

export function DoctorProfilePage() {
  const qc = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Doctor>>({
    name: '',
    specialty: '',
    workingHours: '',
    averageConsultationMinutes: 30,
    delayMinutes: 0,
  });

  const { data: doctor, isLoading, isError, error } = useQuery({
    queryKey: ['doctor-me'],
    queryFn: async () => (await api.get<Doctor>('/api/doctors/me')).data,
  });

  useEffect(() => {
    if (doctor) {
      setFormData({
        name: doctor.name,
        specialty: doctor.specialty,
        workingHours: doctor.workingHours,
        averageConsultationMinutes: doctor.averageConsultationMinutes,
        delayMinutes: doctor.delayMinutes,
      });
    }
  }, [doctor]);

  const updateProfile = useMutation({
    mutationFn: async (data: Partial<Doctor>) => {
      return api.put(`/api/doctors/${doctor?.id}`, data);
    },
    onSuccess: async () => {
      setSuccessMessage('Profile updated successfully!');
      setErrorMessage(null);
      setIsEditing(false);
      await qc.invalidateQueries({ queryKey: ['doctor-me'] });
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (err) => {
      setErrorMessage('Failed to update profile. Please try again.');
      setSuccessMessage(null);
      console.error('Update error:', err);
    },
  });

  const handleChange = (field: keyof typeof formData, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    updateProfile.mutate(formData);
  };

  const handleCancel = () => {
    if (doctor) {
      setFormData({
        name: doctor.name,
        specialty: doctor.specialty,
        workingHours: doctor.workingHours,
        averageConsultationMinutes: doctor.averageConsultationMinutes,
        delayMinutes: doctor.delayMinutes,
      });
    }
    setIsEditing(false);
    setErrorMessage(null);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex h-96 items-center justify-center">
          <div className="text-center space-y-3">
            <Clock className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto animate-spin" />
            <p className="text-slate-600 dark:text-slate-400">Loading profile...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="border-red-200 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300">
        <CardContent className="p-5">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <div>
              <p className="font-medium">Failed to load profile</p>
              <p className="text-sm">{error instanceof Error ? error.message : 'Unknown error'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center">
              <Stethoscope className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Doctor Profile</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">Manage your professional information</p>
            </div>
          </div>
        </div>
        {!isEditing && (
          <Button
            onClick={() => setIsEditing(true)}
            className="gap-2"
            variant="default"
          >
            <Edit3 className="h-4 w-4" />
            Edit Profile
          </Button>
        )}
      </div>

      {/* Success Message */}
      {successMessage && (
        <Card className="border-green-200 bg-green-50 dark:border-green-900/40 dark:bg-green-950/20">
          <CardContent className="p-4 flex gap-3 items-start">
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
            <p className="text-green-700 dark:text-green-300 text-sm">{successMessage}</p>
          </CardContent>
        </Card>
      )}

      {/* Error Message */}
      {errorMessage && (
        <Card className="border-red-200 bg-red-50 dark:border-red-900/40 dark:bg-red-950/20">
          <CardContent className="p-4 flex gap-3 items-start">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-700 dark:text-red-300 text-sm">{errorMessage}</p>
          </CardContent>
        </Card>
      )}

      {/* Profile Form */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle>Professional Information</CardTitle>
          <CardDescription>Update your medical profile and practice details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Full Name */}
          <div className="grid gap-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
            {isEditing ? (
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Enter your full name"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-500 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
            ) : (
              <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-100">
                {doctor?.name}
              </p>
            )}
          </div>

          {/* Specialty */}
          <div className="grid gap-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Specialty</label>
            {isEditing ? (
              <input
                type="text"
                value={formData.specialty || ''}
                onChange={(e) => handleChange('specialty', e.target.value)}
                placeholder="e.g., Cardiology, Neurology, General Medicine"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-500 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
            ) : (
              <div className="flex items-center gap-2">
                <Badge variant="default">{doctor?.specialty}</Badge>
              </div>
            )}
          </div>

          {/* Working Hours */}
          <div className="grid gap-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Working Hours</label>
            {isEditing ? (
              <input
                type="text"
                value={formData.workingHours || ''}
                onChange={(e) => handleChange('workingHours', e.target.value)}
                placeholder="e.g., 09:00 - 17:00"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-500 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
            ) : (
              <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
                <Clock className="h-4 w-4 text-slate-400" />
                <p>{doctor?.workingHours}</p>
              </div>
            )}
          </div>

          {/* Average Consultation Minutes */}
          <div className="grid gap-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Average Consultation Duration (minutes)</label>
            {isEditing ? (
              <input
                type="number"
                min="5"
                max="180"
                value={formData.averageConsultationMinutes || 30}
                onChange={(e) => handleChange('averageConsultationMinutes', parseInt(e.target.value) || 30)}
                placeholder="30"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-500 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
            ) : (
              <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
                <Users className="h-4 w-4 text-slate-400" />
                <p>{doctor?.averageConsultationMinutes} minutes</p>
              </div>
            )}
          </div>

          {/* Delay Minutes */}
          <div className="grid gap-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Current Delay (minutes)</label>
            {isEditing ? (
              <input
                type="number"
                min="0"
                max="300"
                value={formData.delayMinutes || 0}
                onChange={(e) => handleChange('delayMinutes', parseInt(e.target.value) || 0)}
                placeholder="0"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-500 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
            ) : (
              <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
                <Clock className="h-4 w-4 text-slate-400" />
                <p>{doctor?.delayMinutes} minutes</p>
              </div>
            )}
            <p className="text-xs text-slate-600 dark:text-slate-400">How far behind schedule you are from planned appointments</p>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleSave}
                disabled={updateProfile.isPending}
                className="gap-2 flex-1 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-700"
              >
                <Save className="h-4 w-4" />
                {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                onClick={handleCancel}
                disabled={updateProfile.isPending}
                variant="secondary"
                className="gap-2 flex-1"
              >
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="border-blue-200 bg-blue-50 dark:border-blue-900/40 dark:bg-blue-950/20">
        <CardContent className="p-5">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
              <p className="font-medium">Profile Information</p>
              <ul className="list-disc list-inside space-y-1 text-xs ml-1">
                <li>Your specialty helps patients find doctors in their field of need</li>
                <li>Average consultation duration is used for queue planning</li>
                <li>Working hours define when you accept new appointments</li>
                <li>Current delay helps patients understand realistic wait times</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
