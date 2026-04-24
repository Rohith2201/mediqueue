import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { readAuth } from '../lib/storage';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { MetricCard } from '../components/ui/DashboardPrimitives';
import { AlertCircle, Plus, Send, CheckCircle2, X } from 'lucide-react';

interface SupportTicket {
  id: number;
  userId: number;
  userName: string;
  userRole: string;
  subject: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
  updatedAt: string;
  adminResponse?: string;
}

const STATUS_COLORS: Record<string, string> = {
  OPEN: '#ef4444',
  IN_PROGRESS: '#f59e0b',
  RESOLVED: '#10b981',
  CLOSED: '#6b7280',
};

const PRIORITY_COLORS: Record<string, string> = {
  LOW: '#3b82f6',
  MEDIUM: '#f59e0b',
  HIGH: '#ef4444',
  CRITICAL: '#8b5cf6',
};

const PRIORITY_LABELS: Record<string, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

export function SupportPage() {
  const auth = readAuth();
  const queryClient = useQueryClient();
  const isAdmin = auth?.role === 'ADMIN';
  const ticketQueryKey = ['support-tickets', auth?.email ?? 'anonymous', auth?.role ?? 'unknown'];

  const [showForm, setShowForm] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [formData, setFormData] = useState({ subject: '', description: '', priority: 'MEDIUM' });
  const [adminResponse, setAdminResponse] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterPriority, setFilterPriority] = useState<string>('');

  // Fetch tickets
  const tickets = useQuery({
    queryKey: ticketQueryKey,
    queryFn: async () => {
      const endpoint = isAdmin ? '/api/support/tickets' : '/api/support/tickets/my';
      return (await api.get<SupportTicket[]>(endpoint)).data;
    },
  });

  // Create ticket mutation
  const createTicket = useMutation({
    mutationFn: async (data: { subject: string; description: string; priority: string }) =>
      (await api.post<SupportTicket>('/api/support/tickets', data)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketQueryKey });
      setFormData({ subject: '', description: '', priority: 'MEDIUM' });
      setShowForm(false);
    },
  });

  // Update ticket status mutation (admin only)
  const updateTicketStatus = useMutation({
    mutationFn: async (params: { ticketId: number; status: string; response?: string }) =>
      (await api.put<SupportTicket>(`/api/support/tickets/${params.ticketId}`, {
        status: params.status,
        adminResponse: params.response,
      })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketQueryKey });
      setSelectedTicket(null);
      setAdminResponse('');
    },
  });

  // Filter and sort tickets
  const filteredTickets = useMemo(() => {
    let filtered = tickets.data ?? [];

    if (filterStatus) {
      filtered = filtered.filter((t) => t.status === filterStatus);
    }
    if (filterPriority) {
      filtered = filtered.filter((t) => t.priority === filterPriority);
    }

    // Sort by updated date, newest first
    return filtered.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [tickets.data, filterStatus, filterPriority]);

  // Calculate statistics
  const openCount = tickets.data?.filter((t) => t.status === 'OPEN').length ?? 0;
  const inProgressCount = tickets.data?.filter((t) => t.status === 'IN_PROGRESS').length ?? 0;
  const resolvedCount = tickets.data?.filter((t) => t.status === 'RESOLVED').length ?? 0;
  const totalCount = tickets.data?.length ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Support Center</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {isAdmin ? 'Manage support tickets from users and doctors' : 'Get help and track your support requests'}
          </p>
        </div>
        {!isAdmin && (
          <Button
            onClick={() => setShowForm(!showForm)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            New Ticket
          </Button>
        )}
      </div>

      {/* Create Ticket Form */}
      {!isAdmin && showForm && (
        <Card className="border-teal-200 dark:border-teal-800 bg-gradient-to-br from-teal-50/50 to-transparent dark:from-teal-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="h-5 w-5 text-teal-600" />
              Create New Support Ticket
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Subject</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Brief description of your issue"
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm outline-none"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detailed description of your issue..."
                rows={4}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm outline-none"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  if (formData.subject && formData.description) {
                    createTicket.mutate(formData);
                  }
                }}
                disabled={!formData.subject || !formData.description || createTicket.isPending}
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                Submit Ticket
              </Button>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Tickets"
          value={totalCount}
          hint="All support requests"
          tone="slate"
        />
        <MetricCard
          label="Open"
          value={openCount}
          hint="Awaiting response"
          tone="red"
        />
        <MetricCard
          label="In Progress"
          value={inProgressCount}
          hint="Being worked on"
          tone="orange"
        />
        <MetricCard
          label="Resolved"
          value={resolvedCount}
          hint="Completed tickets"
          tone="emerald"
        />
      </div>

      {/* Filters (Admin Only) */}
      {isAdmin && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="">All Status</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>
      )}

      {/* Tickets List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Tickets Grid */}
        <div className="lg:col-span-2 space-y-3">
          {tickets.isLoading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-slate-600 dark:text-slate-400">Loading tickets...</p>
              </CardContent>
            </Card>
          ) : filteredTickets.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-slate-600 dark:text-slate-400">
                  {isAdmin ? 'No support tickets yet' : 'No support requests. Everything is good!'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredTickets.map((ticket) => (
              <Card
                key={ticket.id}
                className="cursor-pointer transition-all hover:shadow-lg hover:border-teal-300 dark:hover:border-cyan-400"
                onClick={() => setSelectedTicket(ticket)}
              >
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                          {ticket.subject}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {isAdmin ? `From: ${ticket.userName} (${ticket.userRole})` : `Ticket #${ticket.id}`}
                        </p>
                      </div>
                      <Badge style={{ backgroundColor: PRIORITY_COLORS[ticket.priority] }} className="text-white">
                        {PRIORITY_LABELS[ticket.priority]}
                      </Badge>
                    </div>

                    <p className="line-clamp-2 text-sm text-slate-700 dark:text-slate-300">
                      {ticket.description}
                    </p>

                    <div className="flex items-center justify-between pt-2">
                      <Badge style={{ backgroundColor: STATUS_COLORS[ticket.status] }} className="text-white text-xs">
                        {ticket.status}
                      </Badge>
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        {new Date(ticket.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Detail Panel */}
        {selectedTicket && (
          <div>
            <Card className="sticky top-24 border-slate-200 dark:border-slate-800 shadow-lg">
              <CardHeader className="border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-teal-50/50 to-cyan-50/50 dark:from-teal-950/20 dark:to-cyan-950/20">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Ticket Details</CardTitle>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setSelectedTicket(null);
                      setAdminResponse('');
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Subject
                  </p>
                  <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {selectedTicket.subject}
                  </p>
                </div>

                {isAdmin && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      From
                    </p>
                    <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                      {selectedTicket.userName} ({selectedTicket.userRole})
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Priority
                  </p>
                  <Badge style={{ backgroundColor: PRIORITY_COLORS[selectedTicket.priority] }} className="mt-1 text-white">
                    {PRIORITY_LABELS[selectedTicket.priority]}
                  </Badge>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Status
                  </p>
                  <Badge style={{ backgroundColor: STATUS_COLORS[selectedTicket.status] }} className="mt-1 text-white">
                    {selectedTicket.status}
                  </Badge>
                </div>

                <Separator />

                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2">
                    Description
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                    {selectedTicket.description}
                  </p>
                </div>

                {selectedTicket.adminResponse && (
                  <div className="rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/50 p-3">
                    <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">Admin Response:</p>
                    <p className="text-sm text-blue-900 dark:text-blue-100 whitespace-pre-wrap">
                      {selectedTicket.adminResponse}
                    </p>
                  </div>
                )}

                {isAdmin && selectedTicket.status !== 'CLOSED' && (
                  <div className="space-y-3 border-t border-slate-200 dark:border-slate-700 pt-4">
                    <textarea
                      value={adminResponse}
                      onChange={(e) => setAdminResponse(e.target.value)}
                      placeholder="Type your response here..."
                      rows={3}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm outline-none"
                    />

                    <select
                      value={selectedTicket.status}
                      onChange={(e) => {
                        updateTicketStatus.mutate({
                          ticketId: selectedTicket.id,
                          status: e.target.value,
                          response: adminResponse,
                        });
                      }}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    >
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>

                    <Button
                      onClick={() => {
                        updateTicketStatus.mutate({
                          ticketId: selectedTicket.id,
                          status: selectedTicket.status,
                          response: adminResponse,
                        });
                      }}
                      disabled={updateTicketStatus.isPending}
                      className="w-full gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Update Ticket
                    </Button>
                  </div>
                )}

                <div className="border-t border-slate-200 dark:border-slate-700 pt-3 text-xs text-slate-600 dark:text-slate-400">
                  <p>Created: {new Date(selectedTicket.createdAt).toLocaleString()}</p>
                  <p>Updated: {new Date(selectedTicket.updatedAt).toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
