'use client';

import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Building2, Factory, MessageSquare, UserCheck, Users } from 'lucide-react';
import api from '@/lib/api';
import { asArray, formatDate } from '@/lib/utils';
import { Card, EmptyState, PageHeader, Skeleton, StarRating, StatCard } from '@/components/ui/kit';

type Post = { id: number; caption: string; rating: number; createdAt: string; categoryId: number };
type Category = { id: number; name: string };

async function get<T>(url: string): Promise<T[]> {
  try {
    const res = await api.get(url);
    return asArray<T>(res.data);
  } catch {
    return [];
  }
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({ users: 0, companies: 0, industries: 0, pending: 0, reviews: 0 });
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    async function load() {
      const [u, c, i, p, po, ca] = await Promise.all([
        get<unknown>('/users'),
        get<unknown>('/companies'),
        get<unknown>('/industry'),
        get<unknown>('/admin/employees/pending'),
        get<Post>('/posts'),
        get<Category>('/category'),
      ]);
      setCounts({
        users: u.length,
        companies: c.length,
        industries: i.length,
        pending: p.length,
        reviews: po.length,
      });
      setPosts(po);
      setCategories(ca);
      setLoading(false);
    }
    load();
  }, []);

  const byCategory = categories.map((c) => ({
    name: '#' + c.name,
    count: posts.filter((p) => p.categoryId === c.id).length,
  }));
  const recent = [...posts]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="A quick look at everything happening on Jachai." />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <Skeleton key={n} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard label="Users" value={counts.users} icon={Users} tone="indigo" />
          <StatCard label="Companies" value={counts.companies} icon={Building2} tone="violet" />
          <StatCard label="Industries" value={counts.industries} icon={Factory} tone="emerald" />
          <StatCard label="Pending employees" value={counts.pending} icon={UserCheck} tone="amber" />
          <StatCard label="Reviews" value={counts.reviews} icon={MessageSquare} tone="rose" />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className="mb-4 font-semibold text-slate-800">Reviews by category</h2>
          {byCategory.length === 0 ? (
            <EmptyState title="No categories yet" text="Create categories in Postman to see the chart." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={byCategory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="mb-4 font-semibold text-slate-800">Recent reviews</h2>
          {recent.length === 0 ? (
            <EmptyState title="No reviews yet" />
          ) : (
            <ul className="space-y-4">
              {recent.map((p) => (
                <li key={p.id} className="border-b border-slate-100 pb-3 last:border-0">
                  <StarRating value={p.rating} size={14} />
                  <p className="mt-1 line-clamp-2 text-sm text-slate-700">{p.caption}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatDate(p.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}