'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Building2,
  Factory,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PenSquare,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { clearAuth, getAuth } from '@/lib/auth';
import { ToastProvider } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

const icons = {
  dashboard: LayoutDashboard,
  employees: UserCheck,
  industries: Factory,
  users: Users,
  reviews: MessageSquare,
  write: PenSquare,
  company: Building2,
};

type NavLink = { href: string; label: string; icon: keyof typeof icons };

export default function RoleLayout({
  title,
  role,
  links,
  children,
}: {
  title: string;
  role: 'ADMIN' | 'USER' | 'COMPANY' | 'EMPLOYEE';
  links: NavLink[];
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    const auth = getAuth();
    if (!auth || auth.role !== role) {
      router.replace('/login');
      return;
    }
    setUserId(auth.id);
    setReady(true);
  }, [router, role]);

  function handleLogout() {
    clearAuth();
    router.replace('/login');
  }

  if (!ready) return null;

  return (
    <ToastProvider>
      <div className="min-h-screen bg-slate-50 md:flex">
        {/* mobile top bar */}
        <div className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white md:hidden">
          <span className="text-lg font-bold">Jachai</span>
          <button onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
        </div>

        {open && (
          <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setOpen(false)} />
        )}

        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-gradient-to-b from-slate-900 to-indigo-950 p-5 text-white transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0',
            open ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-2xl font-extrabold text-transparent">
                Jachai
              </p>
              <p className="text-xs text-slate-400">{title}</p>
            </div>
            <button className="md:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 space-y-1">
            {links.map((l) => {
              const Icon = icons[l.icon];
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
                    active
                      ? 'bg-white/10 font-medium text-white shadow-inner'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white',
                  )}
                >
                  <Icon size={18} />
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 text-sm font-bold">
              {role[0]}
            </div>
            <p className="min-w-0 flex-1 truncate text-sm">
              {role.charAt(0) + role.slice(1).toLowerCase()} #{userId}
            </p>
            <button onClick={handleLogout} aria-label="Logout" className="text-slate-300 hover:text-white">
              <LogOut size={18} />
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
      </div>
    </ToastProvider>
  );
}