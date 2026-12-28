import RoleLayout from '@/components/RoleLayout';
import type { ReactNode } from 'react';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleLayout
      title="Admin Panel"
      role="ADMIN"
      links={[
        { href: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
        { href: '/admin/employees', label: 'Pending Employees', icon: 'employees' },
        { href: '/admin/industries', label: 'Industries', icon: 'industries' },
        { href: '/admin/users', label: 'Users', icon: 'users' },
      ]}
    >
      {children}
    </RoleLayout>
  );
}