import { Building2, ScanLine } from 'lucide-react';
import { RoleDashboardShell } from '../../components/common/RoleDashboardShell';

export function AdminDashboard() {
  return (
    <RoleDashboardShell
      roleKey="admin"
      cards={[
        {
          icon: Building2,
          titleKey: 'dashboard.admin.card1Title',
          descKey: 'dashboard.admin.card1Desc',
          actionKey: 'dashboard.admin.card1Action',
          to: '/admin/centres',
        },
        {
          icon: ScanLine,
          titleKey: 'dashboard.admin.card2Title',
          descKey: 'dashboard.admin.card2Desc',
          actionKey: 'dashboard.admin.card2Action',
          to: '/admin/bookings',
        },
      ]}
    />
  );
}
