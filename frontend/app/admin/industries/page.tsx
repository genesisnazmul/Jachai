'use client';

import { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import { asArray, errMsg } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { Button, Card, EmptyState, PageHeader, Skeleton, inputClass } from '@/components/ui/kit';

type Industry = { id: number; industryName: string };

export default function AdminIndustriesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Industry[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');

  async function load() {
    try {
      const res = await api.get('/industry');
      setItems(asArray<Industry>(res.data));
    } catch (e) {
      toast('error', errMsg(e, 'Could not load industries.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function add() {
    if (!name.trim()) {
      toast('error', 'Industry name is required.');
      return;
    }
    try {
      await api.post('/industry', { industryName: name.trim() });
      setName('');
      toast('success', 'Industry added.');
      load();
    } catch (e) {
      toast('error', errMsg(e, 'Could not add industry.'));
    }
  }

  async function save(id: number) {
    if (!editName.trim()) {
      toast('error', 'Industry name is required.');
      return;
    }
    try {
      await api.patch(`/industry/${id}`, { industryName: editName.trim() });
      setEditId(null);
      toast('success', 'Industry updated.');
      load();
    } catch (e) {
      toast('error', errMsg(e, 'Could not update industry.'));
    }
  }

  async function remove(id: number) {
    if (!window.confirm('Delete this industry?')) return;
    try {
      await api.delete(`/industry/${id}`);
      toast('success', 'Industry deleted.');
      load();
    } catch (e) {
      toast('error', errMsg(e, 'Could not delete industry.'));
    }
  }

  const shown = items.filter((i) => i.industryName.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div>
      <PageHeader title="Industries" subtitle="The categories companies choose when they register." />

      <Card className="mb-6">
        <div className="flex flex-wrap gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="New industry name, e.g. Electronics"
            className={inputClass + ' max-w-md flex-1'}
          />
          <Button onClick={add}>
            <Plus size={16} /> Add industry
          </Button>
        </div>
      </Card>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3 top-3 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search industries"
          className={inputClass + ' pl-9'}
        />
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-20" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <EmptyState title="No industries found" text="Add one above to get started." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((i) => (
            <Card key={i.id} className="flex items-center gap-2 transition hover:shadow-md">
              {editId === i.id ? (
                <>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className={inputClass + ' flex-1'}
                  />
                  <Button variant="success" onClick={() => save(i.id)}>
                    Save
                  </Button>
                  <Button variant="secondary" onClick={() => setEditId(null)}>
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <p className="flex-1 font-medium text-slate-800">{i.industryName}</p>
                  <Button
                    variant="secondary"
                    aria-label="Edit"
                    onClick={() => {
                      setEditId(i.id);
                      setEditName(i.industryName);
                    }}
                  >
                    <Pencil size={15} />
                  </Button>
                  <Button variant="danger" aria-label="Delete" onClick={() => remove(i.id)}>
                    <Trash2 size={15} />
                  </Button>
                </>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}