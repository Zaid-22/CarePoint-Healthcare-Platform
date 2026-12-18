import PortalHeader, { DashboardMetrics } from '../../components/common/PortalHeader';
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { AppointmentDto, AppointmentSummaryDto, DoctorDto, ApiResponse } from '../../types';
import doctorPortrait from '../../assets/default-avatar.svg';
import { CalendarIcon, ClockIcon, HourglassIcon } from '../../components/common/Icons';
import ApiImage from '../../components/common/ApiImage';
import { getClinicDateString } from '../../utils/clinicTime';

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [profile, setProfile] = useState<DoctorDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<AppointmentSummaryDto>({
    totalCount: 0, pendingCount: 0, upcomingCount: 0, todayCount: 0,
  });

  useEffect(() => {
    async function loadData() {
      try {
        const clinicDate = getClinicDateString();
        const [appsRes, summaryRes, profileRes] = await Promise.all([
          api.get<ApiResponse<AppointmentDto[]>>(`/appointments/my-appointments?statusGroup=active&date=${clinicDate}&take=100`),
          api.get<ApiResponse<AppointmentSummaryDto>>('/appointments/summary'),
          api.get<ApiResponse<DoctorDto>>('/doctors/me').catch(() => null),
        ]);
        setAppointments(appsRes.data.data || []);
        setSummary(summaryRes.data.data);
        if (profileRes?.data.data) {
          setProfile(profileRes.data.data);
        }
      } catch (e) {
        console.error('Failed to load doctor dashboard', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const todayStr = getClinicDateString();
  const todayApps = appointments.filter((a) => a.appointmentDate && a.appointmentDate.startsWith(todayStr));

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <PortalHeader
        title={profile?.firstName ? 'Welcome back, Dr. ' + profile.lastName : 'Your practice'}
        description="Review today’s schedule and pending appointment requests."
        action={profile?.profilePictureUrl && <ApiImage source={profile.profilePictureUrl} fallback={doctorPortrait} authenticated alt="" />}
      />
      <DashboardMetrics metrics={[
        { label: 'Today’s appointments', count: summary.todayCount, icon: <CalendarIcon /> },
        { label: 'Pending requests', count: summary.pendingCount, icon: <HourglassIcon />, tone: 'amber' },
        { label: 'Total appointments', count: summary.totalCount, icon: <ClockIcon />, tone: 'slate' },
      ]} />

      {/* Today's Schedule */}
      <div className="card" style={{ padding: 28 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, marginBottom: 20 }}>
          Today's Appointments
        </h2>

        {loading ? (
          <div className="skeleton" style={{ height: 100 }} />
        ) : todayApps.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>No appointments scheduled for today.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {todayApps.map((app) => (
              <div key={app.id} style={{ padding: 16, border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{app.patientName}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                    <ClockIcon size={14} color="var(--accent)" />
                    {app.startTime} - {app.endTime}{app.clinicName ? ` · ${app.clinicName}` : ''}
                  </div>
                </div>
                <span className="badge badge-teal">Scheduled</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
