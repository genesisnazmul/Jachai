import RoleLayout from '@/components/RoleLayout';
import type { ReactNode } from 'react';

export default function UserLayout({ children }: { children: ReactNode }) {
  return (
    <RoleLayout
      title="Reviewer"
      role="USER"
      links={[
        { href: '/user/reviews', label: 'All Reviews', icon: 'reviews' },
        { href: '/user/new-review', label: 'Write a Review', icon: 'write' },
      ]}
    >
      {children}
    </RoleLayout>
  );
}