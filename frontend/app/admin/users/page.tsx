'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '@/lib/api';
import { asArray, errMsg, formatDate, initials } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { Badge, Card, EmptyState, PageHeader, Skeleton, inputClass } from '@/components/ui/kit';

type User = {
  id: number;
  userName: string;
  email: string;
  gender?: string | null;
  createdAt: string;
};

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/users');
        setItems(asArray<User>(res.data));
      } catch (e) {
        toast('error', errMsg(e, 'Could not load users.'));
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const term = search.trim().toLowerCase();
  const shown = items.filter(
    (u) => u.userName.toLowerCase().includes(term) || u.email.toLowerCase().includes(term),
  );

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Everyone who can post reviews on Jachai."
        action={<Badge tone="indigo">{items.length} total</Badge>}
      />

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3 top-3 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email"
          className={inputClass + ' pl-9'}
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-16" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4 font-medium">User</th>
                <th className="p-4 font-medium">Gender</th>
                <th className="p-4 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((u) => (
                <tr key={u.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-500 text-sm font-bold text-white">
                        {initials(u.userName)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{u.userName}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 capitalize text-slate-600">{u.gender ?? '-'}</td>
                  <td className="p-4 text-slate-600">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}