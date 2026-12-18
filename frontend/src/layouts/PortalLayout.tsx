import { useRef, useState, type ComponentType } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { logoutFromServer } from '../store/slices/authSlice';
import { LogoutIcon, XIcon } from '../components/common/Icons';
import { Brand } from '../components/common/Brand';
import NotificationDrawer from '../components/common/NotificationDrawer';
import './portal.css';

export interface PortalNavItem {
  to: string;
  label: string;
  icon: ComponentType<{ size?: number; color?: string }>;
}

interface PortalLayoutProps {
  roleLabel: string;
  navItems: PortalNavItem[];
}

export default function PortalLayout({ roleLabel, navItems }: PortalLayoutProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(state => state.auth.user);
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
  const handleLogout = async () => {
    await dispatch(logoutFromServer());
    navigate('/login', { replace: true });
  };

  return (
    <div className="portal-shell" onKeyDown={e => {
      if (expanded && e.key === 'Escape') {
        setExpanded(false);
        toggle.current?.focus();
      }
    }}>
      <aside className="portal-rail" onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
      }}>
        <div className="portal-identity">
          <Brand home={navItems[0].to} />
          <NotificationDrawer />
          <button className="portal-toggle" aria-label={expanded ? 'Close navigation' : 'Open navigation'}
            ref={toggle} aria-controls="portal-menu" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? <XIcon /> : <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 6h18M3 12h18M3 18h18" /></svg>}
          </button>
        </div>
        <div id="portal-menu" className={expanded ? 'portal-open' : ''}>
          <nav className="portal-nav" aria-label={roleLabel + ' navigation'}>
            <span className="portal-label">{roleLabel} portal</span>
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} onClick={() => setExpanded(false)}
                className={({ isActive }) => 'portal-nav-link' + (isActive ? ' is-active' : '')}>
                <Icon size={20} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="portal-account">
            <div className="portal-account-copy">
              <span aria-hidden="true">{(name || user?.email || roleLabel)[0].toUpperCase()}</span>
              <div>
                <strong>{name || roleLabel}</strong>
                <small title={user?.email}>{user?.email}</small>
              </div>
            </div>
            <button className="btn btn-ghost portal-sign-out" onClick={handleLogout} type="button">
              <LogoutIcon size={18} /> Sign out
            </button>
          </div>
        </div>
      </aside>
      <main className="portal-main" onClick={() => setExpanded(false)}>
        <Outlet />
      </main>
    </div>
  );
}
