import { XIcon } from '../../components/common/Icons';
import PortalHeader from '../../components/common/PortalHeader';
import { useEffect, useRef, useState } from 'react';
import api from '../../api/client';
import type { PublicDoctorDto, SpecialtyDto, AvailableSlotDto, ApiResponse } from '../../types';
import { getClinicDateString } from '../../utils/clinicTime';
import { resolveApiAssetUrl } from '../../utils/apiAssets';
import PaginationControls from '../../components/common/PaginationControls';
import { createLatestRequestGuard } from '../../utils/latestRequest';

const PAGE_SIZE = 20;

export default function FindDoctors() {
  const [doctors, setDoctors] = useState<PublicDoctorDto[]>([]);
  const [specialties, setSpecialties] = useState<SpecialtyDto[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<PublicDoctorDto | null>(null);
  const [selectedClinicId, setSelectedClinicId] = useState('');
  const [slots, setSlots] = useState<AvailableSlotDto[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(getClinicDateString());
  const [bookingSlot, setBookingSlot] = useState<AvailableSlotDto | null>(null);
  const [notes, setNotes] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [skip, setSkip] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const bookingPanel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!selectedDoctor) return;
    bookingPanel.current?.focus({ preventScroll: true });
    bookingPanel.current?.scrollIntoView({ block: 'nearest' });
  }, [selectedDoctor]);
  const slotRequest = useRef<AbortController | null>(null);
  const slotRequestGuard = useRef(createLatestRequestGuard());

  useEffect(() => {
    async function loadSpecialties() {
      try {
        const specRes = await api.get<ApiResponse<SpecialtyDto[]>>('/specialties');
        setSpecialties(specRes.data.data || []);
      } catch (e) {
        console.error('Failed to load specialties', e);
      }
    }
    loadSpecialties();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadDoctors() {
      try {
        setLoading(true);
        const specialtyName = specialties.find((specialty) => specialty.id === selectedSpecialty)?.name;
        const params = new URLSearchParams({ skip: String(skip), take: String(PAGE_SIZE) });
        if (specialtyName) params.set('specialty', specialtyName);
        const docRes = await api.get<ApiResponse<PublicDoctorDto[]>>(`/doctors?${params.toString()}`, {
          signal: controller.signal,
        });
        setDoctors(docRes.data.data || []);
        setTotalCount(docRes.data.pagination?.totalCount ?? docRes.data.data?.length ?? 0);
      } catch (e) {
        if (controller.signal.aborted) return;
        console.error('Failed to load doctors', e);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadDoctors();
    return () => controller.abort();
  }, [selectedSpecialty, skip, specialties]);

  useEffect(() => () => {
    slotRequest.current?.abort();
    slotRequestGuard.current.invalidate();
  }, []);

  const handleSelectDoctor = async (doc: PublicDoctorDto) => {
    setSelectedDoctor(doc);
    setSelectedClinicId(doc.clinics.length === 1 ? doc.clinics[0].id : '');
    setSlots([]);
    setBookingSlot(null);
    setBookingSuccess(false);
    setBookingError(null);
    await fetchSlots(doc.id, selectedDate);
  };

  const fetchSlots = async (doctorId: string, date: string) => {
    slotRequest.current?.abort();
    const controller = new AbortController();
    slotRequest.current = controller;
    const requestVersion = slotRequestGuard.current.begin();
    setSlots([]);
    setLoadingSlots(true);
    try {
      const res = await api.get<ApiResponse<AvailableSlotDto[]>>(
        `/doctors/${doctorId}/slots?date=${date}`,
        { signal: controller.signal },
      );
      if (slotRequestGuard.current.isCurrent(requestVersion))
        setSlots(res.data.data || []);
    } catch (e) {
      if (controller.signal.aborted || !slotRequestGuard.current.isCurrent(requestVersion)) return;
      console.error('Failed to fetch slots', e);
      setSlots([]);
    } finally {
      if (slotRequestGuard.current.isCurrent(requestVersion)) setLoadingSlots(false);
    }
  };

  const closeBookingPanel = () => {
    slotRequest.current?.abort();
    slotRequestGuard.current.invalidate();
    setSelectedDoctor(null);
    setSelectedClinicId('');
    setSlots([]);
    setBookingSlot(null);
    setLoadingSlots(false);
  };

  const handleBook = async () => {
    if (!selectedDoctor || !selectedClinicId || !bookingSlot) return;
    setBookingError(null);
    try {
      await api.post('/appointments', {
        doctorProfileId: selectedDoctor.id,
        clinicId: selectedClinicId,
        appointmentDate: selectedDate,
        startTime: bookingSlot.startTime,
        endTime: bookingSlot.endTime,
        notes,
      });
      setBookingSuccess(true);
      setBookingSlot(null);
      setNotes('');
      fetchSlots(selectedDoctor.id, selectedDate);
    } catch (err: any) {
      setBookingError(err.response?.data?.message || 'Failed to book appointment.');
    }
  };

  const filteredDoctors = doctors;

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <PortalHeader title="Find a doctor" description="Choose a specialty, compare fees and view available times." />

      {/* Filter bar */}
      <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 700 }}>
              Specialty
            </h2>

          </div>

          {selectedSpecialty && (
            <button
              className="btn btn-ghost"
              onClick={() => { setSelectedSpecialty(''); setSkip(0); }}
              style={{ fontSize: '0.8125rem', color: 'var(--accent)' }}
            >
              Clear Filter
            </button>
          )}
        </div>

        {/* Quick specialty chip pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
          <button
            type="button"
            onClick={() => setSelectedSpecialty('')}
            className={`btn ${selectedSpecialty === '' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', borderRadius: 20, fontSize: '0.8125rem', fontWeight: 500 }}
          >
            All Specialties{!selectedSpecialty ? ` (${totalCount})` : ''}
          </button>
          {specialties.map((s) => {
            const isSelected = selectedSpecialty === s.id;
            const docCount = s.doctorCount ?? 0;
            return (
              <button
                key={s.id}
                type="button"
              onClick={() => { setSelectedSpecialty(isSelected ? '' : s.id); setSkip(0); }}
                style={{
                  padding: '6px 14px',
                  borderRadius: 20,
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                  border: isSelected ? '1.5px solid var(--accent)' : '1px solid var(--border-default)',
                  background: isSelected ? 'var(--accent)' : 'var(--bg-surface)',
                  color: isSelected ? 'white' : 'var(--text-primary)',
                  cursor: 'pointer',
                  transition: 'all 120ms ease'
                }}
              >
                {s.name} {docCount > 0 ? `(${docCount})` : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Doctor list & slot drawer grid */}
      <div className="portal-booking">
        {/* Doctor Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {loading ? (
            <div className="skeleton" style={{ height: 160 }} />
          ) : filteredDoctors.length === 0 ? (
            <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
              No doctors found matching your criteria.
            </div>
          ) : (
            filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                className="card"
                style={{
                  padding: 24, flexWrap: 'wrap', gap: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: selectedDoctor?.id === doc.id ? '2px solid var(--accent)' : '1px solid var(--border-default)',
                }}
              >
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  {doc.profilePictureUrl && (
                    <img
                      src={resolveApiAssetUrl(doc.profilePictureUrl)}
                      alt={`Dr. ${doc.firstName}`}
                      style={{ width: 64, height: 64, borderRadius: 99, objectFit: 'cover', border: '2px solid var(--accent)' }}
                      onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                    />
                  )}
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700 }}>
                      Dr. {doc.firstName} {doc.lastName}
                    </h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '6px 0 10px' }}>
                    {doc.specialties?.map((s) => (
                      <span key={s.id} className="badge badge-teal">{s.name}</span>
                    ))}
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', maxWidth: 400 }}>
                    {doc.bio || 'Experienced medical professional.'}
                  </p>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, marginTop: 8, color: 'var(--color-teal-800)' }}>
                    Fee: {doc.consultationFee} JOD
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {doc.clinics.length > 0
                      ? doc.clinics.map((clinic) => `${clinic.name}${clinic.city ? ` · ${clinic.city}` : ''}`).join(' • ')
                      : 'No active clinic location assigned'}
                  </div>
                </div>
              </div>

                <button
                  className="btn btn-primary"
                  onClick={() => handleSelectDoctor(doc)}
                  disabled={doc.clinics.length === 0}
                >
                  {doc.clinics.length === 0 ? 'Location unavailable' : 'View Schedule'}
                </button>
              </div>
            ))
          )}
          <PaginationControls
            skip={skip}
            take={PAGE_SIZE}
            totalCount={totalCount}
            onPageChange={(nextSkip) => { setSkip(nextSkip); closeBookingPanel(); }}
          />
        </div>

        {/* Slot booking drawer */}
        {selectedDoctor && (
          <div className="card booking-panel" ref={bookingPanel} tabIndex={-1} role="region" aria-label="Book an appointment">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700 }}>
                Schedule with Dr. {selectedDoctor.lastName}
              </h2>
              <button className="btn btn-ghost" aria-label="Close booking panel" onClick={closeBookingPanel}><XIcon /></button>
            </div>

            {bookingSuccess && (
              <div style={{ padding: 12, background: 'var(--color-teal-50)', color: 'var(--color-teal-800)', borderRadius: 'var(--radius-md)', marginBottom: 16 }}>
                Appointment request sent.
              </div>
            )}
            {bookingError && (
              <div style={{ padding: 12, background: 'var(--color-rose-100)', color: 'var(--color-rose-600)', borderRadius: 'var(--radius-md)', marginBottom: 16 }}>
                {bookingError}
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label" htmlFor="booking-clinic">Clinic location</label>
              <select
                id="booking-clinic"
                className="form-input"
                value={selectedClinicId}
                onChange={(event) => { setSelectedClinicId(event.target.value); setBookingSlot(null); }}
                required
              >
                <option value="">Choose the visit location</option>
                {selectedDoctor.clinics.map((clinic) => (
                  <option key={clinic.id} value={clinic.id}>
                    {clinic.name}{clinic.city ? ` — ${clinic.city}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label" htmlFor="visit-date">Select date</label>
              <input
                id="visit-date" type="date"
                className="form-input"
                value={selectedDate}
                min={getClinicDateString()}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setBookingSlot(null);
                  setBookingSuccess(false);
                  setBookingError(null);
                  void fetchSlots(selectedDoctor.id, e.target.value);
                }}
              />
            </div>

            <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>Available Slots</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              {loadingSlots ? (
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', gridColumn: '1 / -1' }}>
                  Loading current availability…
                </span>
              ) : slots.length === 0 ? (
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', gridColumn: '1 / -1' }}>
                  No slots available for this date.
                </span>
              ) : (
                slots.map((slot, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={!slot.isAvailable}
                    className={`btn ${bookingSlot === slot ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ fontSize: '0.8125rem', padding: '8px 12px' }}
                    onClick={() => setBookingSlot(slot)}
                  >
                    {slot.startTime} - {slot.endTime}
                  </button>
                ))
              )}
            </div>

            {bookingSlot && selectedClinicId && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Reason for visit (optional)</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Briefly describe your symptoms or reason for visit…"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <button className="btn btn-primary" onClick={handleBook} style={{ width: '100%', padding: '12px' }}>
                  Confirm Booking ({bookingSlot.startTime})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
