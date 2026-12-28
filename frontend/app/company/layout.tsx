import RoleLayout from '@/components/RoleLayout';
import type { ReactNode } from 'react';

export default function CompanyLayout({ children }: { children: ReactNode }) {
  return (
    <RoleLayout
      title="Company"
      role="COMPANY"
      links={[{ href: '/company/reviews', label: 'Reviews About Us', icon: 'company' }]}
    >
      {children}
    </RoleLayout>
  );
}