import { Activity, Building2, Ticket, UserCircle2 } from 'lucide-react';
import { RoleDashboardShell } from '../../components/common/RoleDashboardShell';

export function FarmerDashboard() {
  return (
    <RoleDashboardShell
      roleKey="farmer"
      cards={[
        {
          icon: Building2,
          titleKey: 'dashboard.farmer.card1Title',
          descKey: 'dashboard.farmer.card1Desc',
          actionKey: 'dashboard.farmer.card1Action',
          to: '/farmer/centres',
        },
        {
          icon: Ticket,
          titleKey: 'dashboard.farmer.card3Title',
          descKey: 'dashboard.farmer.card3Desc',
          actionKey: 'dashboard.farmer.card3Action',
          to: '/farmer/bookings',
        },
        {
          icon: Activity,
          titleKey: 'dashboard.farmer.card4Title',
          descKey: 'dashboard.farmer.card4Desc',
          actionKey: 'dashboard.farmer.card4Action',
          to: '/farmer/queue',
        },
        {
          icon: UserCircle2,
          titleKey: 'dashboard.farmer.card2Title',
          descKey: 'dashboard.farmer.card2Desc',
          actionKey: 'dashboard.farmer.card2Action',
          to: '/farmer/profile',
        },
      ]}
    />
  );
}
