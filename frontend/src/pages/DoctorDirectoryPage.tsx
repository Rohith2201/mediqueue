import { useState, useEffect, useMemo } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, Star, MapPin, Clock } from 'lucide-react';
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

const ITEMS_PER_PAGE = 6;

export function DoctorDirectoryPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);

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

  // Get unique departments
  const departments = useMemo(() => {
    const unique = [...new Set(doctors.map((d) => d.specialty))].sort();
    return unique;
  }, [doctors]);

  // Filter doctors
  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept = !selectedDept || doctor.specialty === selectedDept;
      return matchesSearch && matchesDept;
    });
  }, [doctors, searchTerm, selectedDept]);

  // Pagination
  const totalPages = Math.ceil(filteredDoctors.length / ITEMS_PER_PAGE);
  const paginatedDoctors = useMemo(() => {
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredDoctors.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [filteredDoctors, currentPage]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center">
            <Search className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Doctor Directory</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">Find and book appointments with our qualified doctors</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard label="Total Doctors" value={doctors.length} hint="Available for booking" tone="emerald" />
        <MetricCard label="Departments" value={departments.length} hint="Specializations" tone="blue" />
        <MetricCard label="Visible" value={filteredDoctors.length} hint="Matching your search" tone="purple" />
      </div>

      {/* Search & Filter Bar */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          {/* Search Bar */}
          <div className="flex-1 flex items-center gap-2 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 bg-slate-50 dark:bg-slate-900">
            <Search className="h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search doctors by name..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="flex-1 bg-transparent outline-none text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 text-sm"
            />
          </div>

          {/* Department Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-slate-500" />
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm outline-none hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters Display */}
        {(searchTerm || selectedDept) && (
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-slate-600 dark:text-slate-400">Active filters:</span>
            {searchTerm && (
              <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                Name: {searchTerm}
              </Badge>
            )}
            {selectedDept && (
              <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">
                {selectedDept}
              </Badge>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setSearchTerm('');
                setSelectedDept('');
                setCurrentPage(1);
              }}
              className="text-xs h-6"
            >
              Clear All
            </Button>
          </div>
        )}
      </div>

      {/* Doctors Grid */}
      <div>
        {isLoading ? (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-slate-600 dark:text-slate-400">Loading doctors...</p>
            </CardContent>
          </Card>
        ) : filteredDoctors.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-slate-600 dark:text-slate-400">No doctors found matching your search</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Doctor Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedDoctors.map((doctor) => (
                <Card key={doctor.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-0">
                    {/* Header with gradient */}
                    <div className="bg-gradient-to-r from-teal-500/15 to-cyan-500/15 dark:from-teal-950/40 dark:to-cyan-950/40 px-4 py-4 border-b border-slate-200 dark:border-slate-700">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">{doctor.name}</h3>
                        <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-950/30 px-2 py-1 rounded">
                          <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                          <span className="text-xs font-semibold text-yellow-700 dark:text-yellow-300">4.8</span>
                        </div>
                      </div>
                      <Badge className="bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300 text-xs">
                        {doctor.specialty}
                      </Badge>
                    </div>

                    {/* Details */}
                    <div className="p-4 space-y-3">
                      {/* Info Grid */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Clock className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                            <p className="text-xs text-slate-600 dark:text-slate-400">Avg. Consultation</p>
                          </div>
                          <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{doctor.averageConsultationMinutes}</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">minutes</p>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <MapPin className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                            <p className="text-xs text-slate-600 dark:text-slate-400">Working Hours</p>
                          </div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{doctor.workingHours}</p>
                        </div>
                      </div>

                      {/* CTA Button */}
                      <Button className="w-full mt-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700">
                        Book Appointment
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4">
                <div className="text-center text-sm text-slate-600 dark:text-slate-400 sm:text-left">
                  Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredDoctors.length)} of {filteredDoctors.length}
                </div>

                <div className="flex items-center gap-2 justify-center">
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
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
