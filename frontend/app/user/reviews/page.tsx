'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { PenSquare, Search } from 'lucide-react';
import api from '@/lib/api';
import { asArray, cn, formatDate, initials } from '@/lib/utils';
import { Badge, Card, EmptyState, PageHeader, Skeleton, StarRating, inputClass, primaryLink } from '@/components/ui/kit';

type Post = {
  id: number;
  caption: string;
  rating: number;
  createdAt: string;
  companyId: number;
  productId: number;
  categoryId: number;
};
type Category = { id: number; name: string };
type Company = { id: number; companyName: string };
type Product = { id: number; name: string };

async function get<T>(url: string): Promise<T[]> {
  try {
    const res = await api.get(url);
    return asArray<T>(res.data);
  } catch {
    return [];
  }
}

export default function UserReviewsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [text, setText] = useState('');

  useEffect(() => {
    async function load() {
      const [p, c, co, pr] = await Promise.all([
        get<Post>('/posts'),
        get<Category>('/category'),
        get<Company>('/companies'),
        get<Product>('/products'),
      ]);
      setPosts(p);
      setCategories(c);
      setCompanies(co);
      setProducts(pr);
      setLoading(false);
    }
    load();
  }, []);

  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? 'general';
  const companyName = (id: number) => companies.find((c) => c.id === id)?.companyName ?? 'Unknown company';
  const productName = (id: number) => products.find((p) => p.id === id)?.name ?? 'Unknown product';

  const shown = useMemo(() => {
    const term = text.trim().toLowerCase();
    return posts
      .filter((p) => {
        if (categoryId !== null && p.categoryId !== categoryId) return false;
        if (!term) return true;
        if (term.startsWith('#')) {
          const cat = categories.find((c) => c.id === p.categoryId)?.name ?? '';
          return cat.toLowerCase().includes(term.slice(1));
        }
        return p.caption.toLowerCase().includes(term);
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [posts, categories, categoryId, text]);

  return (
    <div>
      <PageHeader
        title="All Reviews"
        subtitle="Honest experiences from real people. Search text, or type #devices."
        action={
          <Link href="/user/new-review" className={primaryLink}>
            <PenSquare size={16} /> Write a review
          </Link>
        }
      />

      <div className="relative mb-4 max-w-xl">
        <Search size={16} className="absolute left-3 top-3 text-slate-400" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search reviews..."
          className={inputClass + ' pl-9'}
        />
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setCategoryId(null)}
          className={cn(
            'rounded-full px-4 py-1.5 text-sm transition',
            categoryId === null ? 'bg-indigo-600 text-white shadow' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50',
          )}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoryId(c.id)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm transition',
              categoryId === c.id ? 'bg-indigo-600 text-white shadow' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50',
            )}
          >
            #{c.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-32" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <EmptyState title="No reviews found" text="Try another category or write the first review." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {shown.map((p) => (
            <Card key={p.id} className="transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-bold text-white">
                  {initials(companyName(p.companyId))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{productName(p.productId)}</p>
                  <p className="truncate text-sm text-slate-500">by {companyName(p.companyId)}</p>
                </div>
                <StarRating value={p.rating} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{p.caption}</p>
              <div className="mt-4 flex items-center justify-between">
                <Badge tone="indigo">#{categoryName(p.categoryId)}</Badge>
                <span className="text-xs text-slate-400">{formatDate(p.createdAt)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}