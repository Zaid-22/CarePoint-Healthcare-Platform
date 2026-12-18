import PortalHeader, { DashboardMetrics } from '../../components/common/PortalHeader';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import type { AppointmentDto, AppointmentSummaryDto, NotificationDto, PatientDto, ApiResponse } from '../../types';
import { CalendarIcon, ClockIcon, BellIcon, PlusIcon } from '../../components/common/Icons';

export default function PatientDashboard() {
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [profile, setProfile] = useState<PatientDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<AppointmentSummaryDto>({
    totalCount: 0, pendingCount: 0, upcomingCount: 0, todayCount: 0,
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [appRes, summaryRes, notifRes, profileRes] = await Promise.all([
          api.get<ApiResponse<AppointmentDto[]>>('/appointments/my-appointments?statusGroup=upcoming&take=10'),
          api.get<ApiResponse<AppointmentSummaryDto>>('/appointments/summary'),
          api.get<ApiResponse<NotificationDto[]>>('/notifications'),
          api.get<ApiResponse<PatientDto>>('/patients/me').catch(() => null),
        ]);
        setAppointments(appRes.data.data || []);
        setSummary(summaryRes.data.data);
        setNotifications(notifRes.data.data || []);
        if (profileRes?.data.data) {
          setProfile(profileRes.data.data);
        }
      } catch (e) {
        console.error('Failed to load dashboard data', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const upcoming = appointments.filter((a) => a.status === 0 || a.status === 1);

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <PortalHeader
        title={profile?.firstName ? 'Welcome back, ' + profile.firstName : 'Your health overview'}
        description="Check your next visit and catch up on recent updates."
        action={<Link to="/find-doctors" className="btn btn-primary"><PlusIcon size={18} /> Book appointment</Link>}
      />
      <DashboardMetrics metrics={[
        { label: 'Upcoming visits', count: summary.upcomingCount, icon: <CalendarIcon /> },
        { label: 'Total appointments', count: summary.totalCount, icon: <ClockIcon />, tone: 'slate' },
        { label: 'Unread notifications', count: notifications.filter(n => !n.isRead).length, icon: <BellIcon />, tone: 'amber' },
      ]} />
      <div className="portal-columns">
        {/* Next Appointment Card */}
        <div className="card">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, marginBottom: 20 }}>
            Upcoming Appointments
          </h2>

          {loading ? (
            <div className="skeleton" style={{ height: 100 }} />
          ) : upcoming.length === 0 ? (
            <div style={{ padding: '36px 24px', textAlign: 'center', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>No upcoming appointments scheduled.</p>
              <Link to="/find-doctors" className="btn btn-secondary" style={{ fontSize: '0.875rem' }}>
                Find a Doctor
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {upcoming.map((app) => (
                <div
                  key={app.id}
                  style={{
                    padding: 16,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-default)',
                    display: 'flex',
                    justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '1rem' }}>{app.doctorName}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: 2, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <CalendarIcon size={14} color="var(--accent)" />
                        {new Date(app.appointmentDate).toLocaleDateString()}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <ClockIcon size={14} color="var(--accent)" />
                  {app.startTime} - {app.endTime}{app.clinicName ? ` · ${app.clinicName}` : ''}
                      </span>
                    </div>
                  </div>
                  <span className={`badge ${app.status === 1 ? 'badge-teal' : 'badge-amber'}`}>
                    {app.status === 1 ? 'Confirmed' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications Sidebar */}
        <div className="card">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, marginBottom: 20 }}>
            Recent Activity
          </h2>

          {loading ? (
            <div className="skeleton" style={{ height: 120 }} />
          ) : notifications.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No recent notifications.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {notifications.slice(0, 5).map((n) => (
                <div key={n.id} style={{ borderBottom: '1px solid var(--border-default)', paddingBottom: 10 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{n.title}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {n.message}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
