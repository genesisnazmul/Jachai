'use client';

import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MessageSquare, Star, ThumbsUp } from 'lucide-react';
import api from '@/lib/api';
import { getAuth } from '@/lib/auth';
import { asArray, errMsg, formatDate } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { Badge, Card, EmptyState, PageHeader, Skeleton, StarRating, StatCard } from '@/components/ui/kit';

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
type Product = { id: number; name: string };

export default function CompanyReviewsPage() {
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const myId = getAuth()?.id;
        const [p, c, pr] = await Promise.all([
          api.get('/posts'),
          api.get('/category'),
          api.get('/products'),
        ]);
        setPosts(asArray<Post>(p.data).filter((x) => x.companyId === myId));
        setCategories(asArray<Category>(c.data));
        setProducts(asArray<Product>(pr.data));
      } catch (e) {
        toast('error', errMsg(e, 'Could not load reviews.'));
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const average = posts.length ? posts.reduce((s, p) => s + p.rating, 0) / posts.length : 0;
  const positive = posts.filter((p) => p.rating >= 4).length;
  const distribution = [1, 2, 3, 4, 5].map((n) => ({
    name: n + ' star',
    count: posts.filter((p) => p.rating === n).length,
  }));
  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? 'general';
  const productName = (id: number) => products.find((p) => p.id === id)?.name ?? 'Unknown product';

  return (
    <div>
      <PageHeader title="Reviews About Us" subtitle="What customers are saying about your products." />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total reviews" value={posts.length} icon={MessageSquare} tone="indigo" />
          <StatCard label="Average rating" value={average.toFixed(1)} icon={Star} tone="amber" />
          <StatCard label="Positive (4 to 5 stars)" value={positive} icon={ThumbsUp} tone="emerald" />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <h2 className="mb-4 font-semibold text-slate-800">Rating distribution</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={distribution}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#f59e0b" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <div className="space-y-4 lg:col-span-3">
          {!loading && posts.length === 0 ? (
            <EmptyState title="No reviews yet" text="Reviews about your company will show up here." />
          ) : (
            posts.map((p) => (
              <Card key={p.id} className="transition hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-900">{productName(p.productId)}</p>
                  <StarRating value={p.rating} />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{p.caption}</p>
                <div className="mt-3 flex items-center justify-between">
                  <Badge tone="indigo">#{categoryName(p.categoryId)}</Badge>
                  <span className="text-xs text-slate-400">{formatDate(p.createdAt)}</span>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}