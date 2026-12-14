import { BarChart3, MonitorCheck } from 'lucide-react';
import { RoleDashboardShell } from '../../components/common/RoleDashboardShell';

export function OfficerDashboard() {
  return (
    <RoleDashboardShell
      roleKey="officer"
      cards={[
        {
          icon: MonitorCheck,
          titleKey: 'dashboard.officer.card1Title',
          descKey: 'dashboard.officer.card1Desc',
        },
        {
          icon: BarChart3,
          titleKey: 'dashboard.officer.card2Title',
          descKey: 'dashboard.officer.card2Desc',
        },
      ]}
    />
  );
}
