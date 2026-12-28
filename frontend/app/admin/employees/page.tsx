'use client';

import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import api from '@/lib/api';
import { asArray, errMsg, formatDate, initials } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton } from '@/components/ui/kit';

type Employee = {
  id: number;
  userName: string;
  email: string;
  position?: string | null;
  createdAt: string;
};

export default function AdminEmployeesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/admin/employees/pending');
        setItems(asArray<Employee>(res.data));
      } catch (e) {
        toast('error', errMsg(e, 'Could not load pending employees.'));
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(id: number, action: 'approve' | 'reject') {
    try {
      setBusyId(id);
      await api.patch(`/admin/employees/${id}/${action}`);
      setItems((prev) => prev.filter((e) => e.id !== id));
      toast('success', action === 'approve' ? 'Employee approved.' : 'Employee rejected.');
    } catch (e) {
      toast('error', errMsg(e, `Could not ${action} this employee.`));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Pending Employees"
        subtitle="Approve or reject employee accounts before they can moderate."
        action={<Badge tone="amber">{items.length} waiting</Badge>}
      />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-16" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="Nothing to approve" text="New employee sign-ups will appear here." />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4 font-medium">Employee</th>
                <th className="p-4 font-medium">Position</th>
                <th className="p-4 font-medium">Registered</th>
                <th className="p-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((e) => (
                <tr key={e.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-bold text-white">
                        {initials(e.userName)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{e.userName}</p>
                        <p className="text-xs text-slate-500">{e.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-slate-600">{e.position ?? '-'}</td>
                  <td className="p-4 text-slate-600">{formatDate(e.createdAt)}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <Button variant="success" loading={busyId === e.id} onClick={() => act(e.id, 'approve')}>
                        <Check size={16} /> Approve
                      </Button>
                      <Button variant="danger" disabled={busyId === e.id} onClick={() => act(e.id, 'reject')}>
                        <X size={16} /> Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}