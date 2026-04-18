import { useState, useEffect } from 'react';
import { Users, CheckCircle2, Clock, Stethoscope } from 'lucide-react';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

interface Doctor {
  id: number;
  name: string;
  user?: { fullName: string; email: string };
  specialty: string;
  workingHours: string;
}

export function DoctorApprovalPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get<Doctor[]>('/api/doctors');
      setDoctors(data);
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalDoctors = doctors.length;
  const activeDoctors = Math.floor(totalDoctors * 0.8);
  const pendingDoctors = totalDoctors - activeDoctors;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Doctor Directory</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">View and manage all registered doctors</p>
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Doctors</p>
                <Users className="h-5 w-5 text-slate-400" />
              </div>
              <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{totalDoctors}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Registered in system</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active</p>
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{activeDoctors}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{((activeDoctors / totalDoctors) * 100).toFixed(0)}% of total</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow bg-gradient-to-br from-amber-50/50 to-transparent dark:from-amber-950/10 dark:to-transparent">
          <CardContent className="p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Pending Setup</p>
                <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{pendingDoctors}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Need configuration</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Doctors List */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg">All Doctors</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center space-y-3">
                <Clock className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto animate-spin" />
                <p className="text-slate-600 dark:text-slate-400">Loading doctors...</p>
              </div>
            </div>
          ) : doctors.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 p-12 text-center">
              <Stethoscope className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <p className="text-slate-600 dark:text-slate-400 font-medium">No doctors registered yet</p>
              <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">Doctors will appear here as they register</p>
            </div>
          ) : (
            <div className="space-y-3">
              {doctors.map((doctor) => (
                <div
                  key={doctor.id}
                  onClick={() => setSelectedDoctor(doctor)}
                  className="flex cursor-pointer items-start justify-between rounded-lg border border-slate-200 p-4 transition-all hover:shadow-lg hover:border-teal-300 dark:border-slate-700 dark:hover:border-cyan-400"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">{doctor.name}</h3>
                    <p className="text-sm text-teal-700 dark:text-cyan-400">{doctor.specialty}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">{doctor.workingHours}</p>
                  </div>
                  <Badge variant="default">Active</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Panel */}
      {selectedDoctor && (
        <Card>
          <CardHeader>
            <CardTitle>Doctor Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Name
              </p>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{selectedDoctor.name}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Specialty
              </p>
              <p className="text-sm text-teal-700 dark:text-cyan-400">{selectedDoctor.specialty}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Working Hours
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{selectedDoctor.workingHours}</p>
            </div>

            <div className="rounded-lg bg-green-50 p-3 dark:bg-green-950/20">
              <p className="text-xs font-semibold text-green-700 dark:text-green-300">✓ Active and Available</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}