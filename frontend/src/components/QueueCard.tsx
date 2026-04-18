import type { QueueSnapshot } from '../types';
import { Badge } from './ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface QueueCardProps {
  snapshot: QueueSnapshot | undefined;
}

export function QueueCard({ snapshot }: QueueCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Live Queue</CardTitle>
            <CardDescription>Live updates from WebSocket queue events.</CardDescription>
          </div>
          <Badge>{snapshot?.items.length ?? 0} in queue</Badge>
        </div>
      </CardHeader>

      <CardContent>
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <th className="px-3 py-3">Position</th>
              <th className="px-3 py-3">Patient</th>
              <th className="px-3 py-3">Slot</th>
              <th className="px-3 py-3">ETA</th>
            </tr>
          </thead>
          <tbody>
            {snapshot?.items.map((item) => (
              <tr key={item.appointmentId} className="border-t border-slate-100 bg-white/80 dark:border-slate-800 dark:bg-slate-900/40">
                <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-slate-100">#{item.queuePosition}</td>
                <td className="px-3 py-2.5">{item.patientName}</td>
                <td className="px-3 py-2.5">{item.timeSlot}</td>
                <td className="px-3 py-2.5 text-teal-700 dark:text-cyan-300">{item.estimatedWaitMinutes} min</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {snapshot && snapshot.items.length === 0 && (
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">No active queue entries right now.</p>
      )}
      </CardContent>
    </Card>
  );
}
