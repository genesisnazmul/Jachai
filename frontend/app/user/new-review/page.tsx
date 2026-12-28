'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lightbulb, Send } from 'lucide-react';
import api from '@/lib/api';
import { getAuth } from '@/lib/auth';
import { asArray, errMsg } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { Button, Card, Field, PageHeader, StarInput, inputClass } from '@/components/ui/kit';

type Company = { id: number; companyName: string };
type Product = { id: number; name: string; companyId: number };
type Category = { id: number; name: string };

export default function NewReviewPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [companyId, setCompanyId] = useState('');
  const [productId, setProductId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [rating, setRating] = useState(5);
  const [caption, setCaption] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [co, pr, ca] = await Promise.all([
          api.get('/companies'),
          api.get('/products'),
          api.get('/category'),
        ]);
        setCompanies(asArray<Company>(co.data));
        setProducts(asArray<Product>(pr.data));
        setCategories(asArray<Category>(ca.data));
      } catch (e) {
        toast('error', errMsg(e, 'Could not load the form data.'));
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const companyProducts = products.filter((p) => String(p.companyId) === companyId);

  async function submit() {
    if (!companyId || !productId || !categoryId) {
      toast('error', 'Please choose a company, a product and a category.');
      return;
    }
    const text = caption.trim();
    if (text.length < 5 || text.length > 255) {
      toast('error', 'Review text must be between 5 and 255 characters.');
      return;
    }
    const auth = getAuth();
    if (!auth) {
      toast('error', 'Please log in again.');
      return;
    }
    try {
      setSaving(true);
      await api.post('/posts', {
        caption: text,
        rating,
        companyId: Number(companyId),
        productId: Number(productId),
        categoryId: Number(categoryId),
        userId: auth.id,
      });
      toast('success', 'Review posted. Thank you!');
      router.push('/user/reviews');
    } catch (e) {
      toast('error', errMsg(e, 'Could not post the review.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader title="Write a Review" subtitle="Share an honest experience so others can buy with confidence." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label="Company">
              <select
                value={companyId}
                onChange={(e) => {
                  setCompanyId(e.target.value);
                  setProductId('');
                }}
                className={inputClass}
              >
                <option value="">Select a company</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.companyName}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Product" hint={companyId && companyProducts.length === 0 ? 'This company has no products yet.' : undefined}>
              <select value={productId} onChange={(e) => setProductId(e.target.value)} className={inputClass}>
                <option value="">Select a product</option>
                {companyProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Category (hashtag)">
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
              <option value="">Select a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Your rating">
            <StarInput value={rating} onChange={setRating} />
          </Field>

          <Field label="Your review" hint={`${caption.trim().length}/255 characters (minimum 5)`}>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={5}
              className={inputClass}
              placeholder="What did you like or dislike?"
            />
          </Field>

          <Button onClick={submit} loading={saving}>
            <Send size={16} /> Post review
          </Button>
        </Card>

        <Card className="h-fit bg-gradient-to-br from-indigo-50 to-violet-50">
          <div className="mb-3 flex items-center gap-2 font-semibold text-indigo-700">
            <Lightbulb size={18} /> Tips for a helpful review
          </div>
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600">
            <li>Say what you used the product for.</li>
            <li>Mention one thing you liked and one you did not.</li>
            <li>Pick the category that matches the product, so others can find it.</li>
            <li>Keep it honest and polite.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}