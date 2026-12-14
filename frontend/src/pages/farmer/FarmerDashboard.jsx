import { Activity, QrCode } from 'lucide-react';
import { RoleDashboardShell } from '../../components/common/RoleDashboardShell';

export function FarmerDashboard() {
  return (
    <RoleDashboardShell
      roleKey="farmer"
      cards={[
        {
          icon: QrCode,
          titleKey: 'dashboard.farmer.card1Title',
          descKey: 'dashboard.farmer.card1Desc',
        },
        {
          icon: Activity,
          titleKey: 'dashboard.farmer.card2Title',
          descKey: 'dashboard.farmer.card2Desc',
        },
      ]}
    />
  );
}
