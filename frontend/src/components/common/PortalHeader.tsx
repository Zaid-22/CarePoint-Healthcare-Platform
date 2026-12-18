import type { ReactNode } from 'react';
import { ActivityIcon } from './Icons';

type HeaderProps = {
  title: string;
  description: string;
  action?: ReactNode;
  eyebrow?: string;
};

export default function PortalHeader({ title, description, action, eyebrow }: HeaderProps) {
  return (
    <header className="portal-heading">
      <div>
        {eyebrow && <span><ActivityIcon aria-hidden="true" size={17} />{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}

type Metric = {
  label: string;
  count: number;
  icon: ReactNode;
  tone?: 'amber' | 'rose' | 'slate';
};

export function DashboardMetrics({ metrics }: { metrics: Metric[] }) {
  return (
    <dl className="portal-metrics">
      {metrics.map(({ label, count, icon, tone }) => (
        <div key={label} className="card">
          <dt><span aria-hidden="true" data-tone={tone}>{icon}</span>{label}</dt>
          <dd>{count}</dd>
        </div>
      ))}
    </dl>
  );
}

interface ProfileHeaderProps {
  avatar: ReactNode;
  name: string;
  badge: ReactNode;
  children: ReactNode;
  details: [string, ReactNode][];
}

export function ProfileHeader({ avatar, name, badge, children, details }: ProfileHeaderProps) {
  return (
    <header className="portal-profile">
      <div className="portal-avatar">{avatar}</div>
      <div className="portal-profile-info">
        {badge}
        <h1>{name}</h1>
        <div>{children}</div>
      </div>
      <dl>
        {details.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </header>
  );
}
