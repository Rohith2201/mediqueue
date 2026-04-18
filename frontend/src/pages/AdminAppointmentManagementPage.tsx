import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Appointment } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Trash2, Edit2, AlertCircle, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  BOOKED: 'bg-blue-100 text-blue-800',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
  COMPLETED: 'bg-green-100 text-green-800',
  NO_SHOW: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-100 text-gray-800',
};

const STATUSES = ['ALL', 'BOOKED', 'IN_PROGRESS', 'COMPLETED', 'NO_SHOW', 'CANCELLED'];
const ITEMS_PER_PAGE = 10;

interface EditingAppointment {
  id: number;
  status: string;
}

export function AdminAppointmentManagementPage() {
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [patientNameFilter, setPatientNameFilter] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newStatus, setNewStatus] = useState<string>('');
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const appointments = useQuery({
    queryKey: ['admin-appointments-all'],
    queryFn: async () => (await api.get<Appointment[]>('/api/appointments/all')).data,
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (data: { appointmentId: number; status: string }) => {
      return (
        await api.patch(`/api/appointments/${data.appointmentId}/status?status=${data.status}`)
      ).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-appointments-all'] });
      setEditingId(null);
    },
    onError: (error: any) => {
      alert(`Failed to update appointment: ${error.response?.data?.message || error.message}`);
    },
  });

  const deleteAppointmentMutation = useMutation({
    mutationFn: async (appointmentId: number) => {
      return await api.delete(`/api/appointments/${appointmentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-appointments-all'] });
      setConfirmDelete(null);
    },
    onError: (error: any) => {
      alert(`Failed to delete appointment: ${error.response?.data?.message || error.message}`);
    },
  });

  if (appointments.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin mb-4">
            <CheckCircle2 className="w-8 h-8 text-blue-600" />
          </div>
          <p className="text-gray-600">Loading appointments...</p>
        </div>
      </div>
    );
  }

  if (appointments.isError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md border-red-300 bg-red-50">
          <CardHeader className="flex flex-row items-center gap-3">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <CardTitle className="text-red-800">Error Loading Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700">Failed to load appointments. Please try again later.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const allData = appointments.data ?? [];

  // Get unique departments
  const departments = Array.from(new Set(allData.map((a) => a.doctor.specialty))).sort();

  // Apply all filters
  const filteredData = allData.filter((appointment) => {
    // Status filter
    if (statusFilter !== 'ALL' && appointment.status !== statusFilter) {
      return false;
    }

    // Department filter
    if (departmentFilter !== 'ALL' && appointment.doctor.specialty !== departmentFilter) {
      return false;
    }

    // Date filter
    if (dateFilter) {
      const appointmentDate = new Date(appointment.appointmentDate).toISOString().split('T')[0];
      if (appointmentDate !== dateFilter) {
        return false;
      }
    }

    // Patient name filter
    if (
      patientNameFilter &&
      !appointment.patientName?.toLowerCase().includes(patientNameFilter.toLowerCase())
    ) {
      return false;
    }

    return true;
  });

  // Pagination
  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const pageData = filteredData.slice(startIndex, endIndex);

  const handleFilterChange = () => {
    setCurrentPage(1); // Reset to first page
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Appointment Management</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage and monitor all appointments in the system
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{allData.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Booked
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {allData.filter((a) => a.status === 'BOOKED').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              In Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {allData.filter((a) => a.status === 'IN_PROGRESS').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {allData.filter((a) => a.status === 'COMPLETED').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Cancelled
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {allData.filter((a) => a.status === 'CANCELLED').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Appointments Table */}
      <Card>
        <CardHeader className="space-y-4">
          <CardTitle>All Appointments</CardTitle>

          {/* Filters Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                {/* Patient Name Filter */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Patient Name
              </label>
              <input
                type="text"
                placeholder="Search patient..."
                value={patientNameFilter}
                onChange={(e) => {
                  setPatientNameFilter(e.target.value);
                  handleFilterChange();
                }}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            {/* Status Filter */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  handleFilterChange();
                }}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status === 'ALL' ? 'All Statuses' : status}
                  </option>
                ))}
              </select>
            </div>

            {/* Department Filter */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Department
              </label>
              <select
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  handleFilterChange();
                }}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Filter */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Date
              </label>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  handleFilterChange();
                }}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

        

            {/* Clear Filters Button */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 invisible">
                Action
              </label>
              <Button
                onClick={() => {
                  setStatusFilter('ALL');
                  setDepartmentFilter('ALL');
                  setDateFilter('');
                  setPatientNameFilter('');
                  setCurrentPage(1);
                }}
                variant="outline"
                className="text-sm"
              >
                Clear All
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredData.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">No appointments found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                        ID
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                        Patient
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                        Doctor
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                        Specialty
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                        Time
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                        Status
                      </th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {pageData.map((appointment) => (
                      <tr
                        key={appointment.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">
                          #{appointment.id}
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          {appointment.patientName || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          Dr. {appointment.doctor.name}
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          {appointment.doctor.specialty}
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          {new Date(appointment.appointmentDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          {appointment.timeSlot}
                        </td>
                        <td className="px-4 py-3">
                          {editingId === appointment.id ? (
                            <select
                              value={newStatus}
                              onChange={(e) => setNewStatus(e.target.value)}
                              className="px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-xs"
                            >
                              <option value="">Select Status</option>
                              <option value="BOOKED">Booked</option>
                              <option value="IN_PROGRESS">In Progress</option>
                              <option value="COMPLETED">Completed</option>
                              <option value="NO_SHOW">No Show</option>
                              <option value="CANCELLED">Cancelled</option>
                            </select>
                          ) : (
                            <Badge className={STATUS_COLORS[appointment.status] || 'bg-gray-100'}>
                              {appointment.status}
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2 justify-center">
                            {editingId === appointment.id ? (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    if (newStatus) {
                                      updateStatusMutation.mutate({
                                        appointmentId: appointment.id,
                                        status: newStatus,
                                      });
                                    }
                                  }}
                                  disabled={updateStatusMutation.isPending}
                                  className="bg-green-600 hover:bg-green-700 text-white"
                                >
                                  Save
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => setEditingId(null)}
                                  variant="outline"
                                >
                                  Cancel
                                </Button>
                              </>
                            ) : (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    setEditingId(appointment.id);
                                    setNewStatus(appointment.status);
                                  }}
                                  variant="outline"
                                  className="flex items-center gap-1"
                                >
                                  <Edit2 className="w-3 h-3" />
                                  Edit
                                </Button>
                                {confirmDelete === appointment.id ? (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() =>
                                        deleteAppointmentMutation.mutate(appointment.id)
                                      }
                                      disabled={deleteAppointmentMutation.isPending}
                                      className="bg-red-600 hover:bg-red-700 text-white"
                                    >
                                      Confirm
                                    </Button>
                                    <Button
                                      size="sm"
                                      onClick={() => setConfirmDelete(null)}
                                      variant="outline"
                                    >
                                      Cancel
                                    </Button>
                                  </>
                                ) : (
                                  <Button
                                    size="sm"
                                    onClick={() => setConfirmDelete(appointment.id)}
                                    variant="outline"
                                    className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              <div className="mt-6 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-4">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredData.length)} of{' '}
                  {filteredData.length} appointments
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    variant="outline"
                    size="sm"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </Button>

                  <div className="flex items-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        variant={currentPage === page ? 'default' : 'outline'}
                        size="sm"
                        className="min-w-10"
                      >
                        {page}
                      </Button>
                    ))}
                  </div>

                  <Button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    variant="outline"
                    size="sm"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
