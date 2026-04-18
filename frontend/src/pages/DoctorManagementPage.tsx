import { useState, useEffect, useMemo } from 'react';
import { Trash2, Eye, Settings, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { MetricCard } from '../components/ui/DashboardPrimitives';

interface Doctor {
  id: number;
  name: string;
  specialty: string;
  workingHours: string;
  averageConsultationMinutes: number;
  delayMinutes: number;
}

const ITEMS_PER_PAGE_OPTIONS = [6, 9, 12];

export function DoctorManagementPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);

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

  const deleteDoctor = async (doctorId: number) => {
    if (!confirm('Are you sure you want to delete this doctor?')) return;
    try {
      await api.delete(`/api/doctors/${doctorId}`);
      setDoctors((prev) => prev.filter((d) => d.id !== doctorId));
      setSelectedDoctor(null);
      setCurrentPage(1);
    } catch (error) {
      console.error('Failed to delete doctor:', error);
    }
  };

  // Get unique specialties
  const specialties = useMemo(() => {
    const unique = [...new Set(doctors.map((d) => d.specialty))].sort();
    return unique;
  }, [doctors]);

  // Filter doctors
  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const matchesSearch =
        doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSpecialty = !selectedSpecialty || doctor.specialty === selectedSpecialty;
      return matchesSearch && matchesSpecialty;
    });
  }, [doctors, searchTerm, selectedSpecialty]);

  // Pagination
  const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage);
  const paginatedDoctors = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredDoctors.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredDoctors, currentPage, itemsPerPage]);

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center">
            <Settings className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Doctor Management</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">Manage and monitor all registered doctors</p>
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard label="Total Doctors" value={doctors.length} hint="Active in system" tone="emerald" />
        <MetricCard label="Departments" value={specialties.length} hint="Specializations available" tone="blue" />
        <MetricCard label="Visible" value={filteredDoctors.length} hint="Matching filters" tone="purple" />
      </div>

      {/* Search & Filter Controls */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-4 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="flex-1 flex items-center gap-3 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 bg-slate-50 dark:bg-slate-900">
            <Search className="h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name or specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent outline-none text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 text-sm"
            />
          </div>

          {/* Department Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-slate-500" />
            <select
              value={selectedSpecialty}
              onChange={(e) => {
                setSelectedSpecialty(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm outline-none hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
            >
              <option value="">All Departments</option>
              {specialties.map((specialty) => (
                <option key={specialty} value={specialty}>
                  {specialty}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Doctors Grid */}
        <div className="lg:col-span-2">
          {isLoading ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-slate-600 dark:text-slate-400">Loading doctors...</p>
              </CardContent>
            </Card>
          ) : filteredDoctors.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-slate-600 dark:text-slate-400">No doctors found matching your filters</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Doctor Cards Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {paginatedDoctors.map((doctor) => (
                  <Card
                    key={doctor.id}
                    className="cursor-pointer transition-all hover:shadow-xl hover:border-teal-300 dark:hover:border-cyan-400 overflow-hidden group"
                    onClick={() => setSelectedDoctor(doctor)}
                  >
                    <CardContent className="p-0">
                      <div className="bg-gradient-to-r from-teal-500/10 to-cyan-500/10 dark:from-teal-950/30 dark:to-cyan-950/30 px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{doctor.name}</h3>
                            <Badge className="bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300 text-xs mt-1">
                              {doctor.specialty}
                            </Badge>
                          </div>
                          <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                        </div>
                      </div>

                      <div className="p-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-2">
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Consultation</p>
                            <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{doctor.averageConsultationMinutes}</p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">minutes</p>
                          </div>
                          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-2">
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Delay</p>
                            <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{doctor.delayMinutes}</p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">minutes</p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            <span className="font-medium">Hours:</span> {doctor.workingHours}
                          </p>
                        </div>

                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDoctor(doctor);
                          }}
                          size="sm"
                          variant="outline"
                          className="w-full"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Items per page:</span>
                    <div className="flex gap-2">
                      {ITEMS_PER_PAGE_OPTIONS.map((option) => (
                        <Button
                          key={option}
                          size="sm"
                          variant={itemsPerPage === option ? 'default' : 'outline'}
                          onClick={() => handleItemsPerPageChange(option)}
                          className="text-xs"
                        >
                          {option}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 justify-center sm:justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="gap-1"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="hidden sm:inline">Previous</span>
                    </Button>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter(
                          (page) =>
                            page === 1 ||
                            page === totalPages ||
                            (page >= currentPage - 1 && page <= currentPage + 1)
                        )
                        .map((page, idx, arr) => (
                          <div key={page}>
                            {idx > 0 && arr[idx - 1] !== page - 1 && (
                              <span className="text-slate-600 dark:text-slate-400 px-1">...</span>
                            )}
                            <Button
                              size="sm"
                              variant={currentPage === page ? 'default' : 'outline'}
                              onClick={() => setCurrentPage(page)}
                              className="min-w-10"
                            >
                              {page}
                            </Button>
                          </div>
                        ))}
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="gap-1"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="text-center text-xs text-slate-600 dark:text-slate-400">
                    Page {currentPage} of {totalPages}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Detail Panel */}
        {selectedDoctor && (
          <div>
            <Card className="sticky top-24 border-slate-200 dark:border-slate-800 shadow-lg">
              <CardHeader className="border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-teal-50/50 to-cyan-50/50 dark:from-teal-950/20 dark:to-cyan-950/20">
                <CardTitle className="text-lg text-slate-900 dark:text-slate-100">Doctor Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 pt-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">Name</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{selectedDoctor.name}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Department
                  </p>
                  <Badge className="bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                    {selectedDoctor.specialty}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Working Hours
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{selectedDoctor.workingHours}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 rounded-lg p-4 border border-blue-200/50 dark:border-blue-800/30">
                    <p className="text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                      Avg Consultation
                    </p>
                    <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{selectedDoctor.averageConsultationMinutes}</p>
                    <p className="text-xs text-blue-600 dark:text-blue-400">minutes</p>
                  </div>

                  <div className="space-y-2 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 rounded-lg p-4 border border-orange-200/50 dark:border-orange-800/30">
                    <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                      Current Delay
                    </p>
                    <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{selectedDoctor.delayMinutes}</p>
                    <p className="text-xs text-orange-600 dark:text-orange-400">minutes</p>
                  </div>
                </div>

                <div className="rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border border-green-200 dark:border-green-800/50 p-4">
                  <p className="text-sm font-semibold text-green-700 dark:text-green-300 flex items-center gap-2">
                    <span className="h-3 w-3 bg-green-600 rounded-full animate-pulse"></span>
                    Active and Available
                  </p>
                </div>

                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
                  <Button
                    onClick={() => deleteDoctor(selectedDoctor.id)}
                    variant="destructive"
                    size="sm"
                    className="w-full gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Doctor
                  </Button>
                  <Button
                    onClick={() => setSelectedDoctor(null)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
