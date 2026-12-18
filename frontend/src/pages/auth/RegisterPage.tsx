import { AuthField, AuthLayout, SubmitButton } from './AuthLayout';
import { UserIcon, StethoscopeIcon, CheckIcon, PlusIcon } from '../../components/common/Icons';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { register as registerUser, clearError } from '../../store/slices/authSlice';
import type { RegisterRequest, SpecialtyDto, ApiResponse } from '../../types';
import api from '../../api/client';

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useAppSelector((s) => s.auth);

  const [specialties, setSpecialties] = useState<SpecialtyDto[]>([]);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [specialtyError, setSpecialtyError] = useState(false);
  const [loadingSpecialties, setLoadingSpecialties] = useState(false);

  const [params] = useSearchParams();
  const role = params.get('role');
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterRequest>({
    defaultValues: { role: role === 'Doctor' ? 'Doctor' : 'Patient' },
    shouldUnregister: true,
  });

  const selectedRole = watch('role');
  const password = watch('password');
  const profilePicUrl = watch('profilePictureUrl');

  useEffect(() => {
    if (isAuthenticated && user) {
      const userRoles = user.roles || (user.role ? [user.role] : []);
      let dest = '/dashboard';
      if (userRoles.includes('Admin')) {
        dest = '/admin/dashboard';
      } else if (userRoles.includes('Doctor')) {
        dest = '/doctor/dashboard';
      }
      navigate(dest, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => () => { dispatch(clearError()); }, [dispatch]);

  useEffect(() => {
    if (selectedRole === 'Doctor') {
      const controller = new AbortController();
      setLoadingSpecialties(true);
      setSpecialtyError(false);
      api.get<ApiResponse<SpecialtyDto[]>>('/specialties', { signal: controller.signal })
        .then((res) => setSpecialties(res.data.data || []))
        .catch(() => { if (!controller.signal.aborted) setSpecialtyError(true); })
        .finally(() => { if (!controller.signal.aborted) setLoadingSpecialties(false); });
      return () => controller.abort();
    }
  }, [selectedRole]);

  const toggleSpecialty = (id: string) => {
    setSelectedSpecialties((prev) =>
      prev.includes(id) ? prev.filter((sId) => sId !== id) : [...prev, id]
    );
  };

  const onSubmit = (data: RegisterRequest) => {
    const payload: RegisterRequest = {
      ...data,
      specialtyIds: selectedRole === 'Doctor' ? selectedSpecialties : undefined,
      consultationFee: selectedRole === 'Doctor' && data.consultationFee ? Number(data.consultationFee) : undefined,
    };
    dispatch(registerUser(payload));
  };

  return (
    <AuthLayout wide title="Create your account" description="Choose how you’ll use CarePoint.">
      <form onSubmit={handleSubmit(onSubmit)}>
        <fieldset className="auth-role">
          <legend className="sr-only">Account type</legend>
          <label>
            <input className="sr-only" type="radio" value="Patient" {...register('role', { required: true })} />
            <UserIcon aria-hidden="true" /> Patient
          </label>
          <label>
            <input className="sr-only" type="radio" value="Doctor" {...register('role', { required: true })} />
            <StethoscopeIcon aria-hidden="true" /> Doctor
          </label>
        </fieldset>
        <div className="auth-form-grid">
          <AuthField label="First name" autoComplete="given-name" placeholder="Jane"
            error={errors.firstName?.message} {...register('firstName', { required: 'First name is required' })} />
          <AuthField label="Last name" autoComplete="family-name" placeholder="Smith"
            error={errors.lastName?.message} {...register('lastName', { required: 'Last name is required' })} />
        </div>
        <AuthField label="Email address" type="email" autoComplete="email" placeholder="you@example.com"
          error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
        <AuthField label="Password" type="password" autoComplete="new-password" placeholder="At least 8 characters"
          error={errors.password?.message} {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Minimum 8 characters' } })} />
        <AuthField label="Confirm password" type="password" autoComplete="new-password" placeholder="Repeat your password"
          error={errors.confirmPassword?.message} {...register('confirmPassword', { required: 'Please confirm your password', validate: value => value === password || 'Passwords do not match' })} />

        {selectedRole === 'Doctor' && (
          <section className="auth-practice">
            <div>
              <h2>Practice details</h2>
              <p className="auth-hint">We’ll review your credentials before you can accept appointments.</p>
            </div>
            <fieldset>
              <legend className="form-label">Clinical specialties</legend>
              {loadingSpecialties ? <p role="status" className="auth-hint">Loading specialties…</p>
                : specialtyError ? <p role="alert" className="form-error">Couldn’t load specialties. Try again later.</p>
                : specialties.length === 0 ? <p className="auth-hint">No specialties available.</p> : (
                  <div className="auth-specialties">
                    {specialties.map(specialty => {
                      const selected = selectedSpecialties.includes(specialty.id);
                      return (
                        <button type="button" key={specialty.id} onClick={() => toggleSpecialty(specialty.id)} aria-pressed={selected}>
                          {selected ? <CheckIcon size={15} /> : <PlusIcon size={15} />}{specialty.name}
                        </button>
                      );
                    })}
                  </div>
                )}
            </fieldset>
            <div className="auth-form-grid">
              <AuthField label="License number" maxLength={100} placeholder="JMC-12345" error={errors.licenseNumber?.message}
                {...register('licenseNumber', { required: 'License number is required' })} />
              <AuthField label="License expiry date" type="date" error={errors.licenseExpiryDate?.message}
                {...register('licenseExpiryDate', { required: 'License expiry date is required' })} />
            </div>
            <AuthField label="Licensing authority" maxLength={200} placeholder="Jordan Medical Council"
              error={errors.licensingAuthority?.message} {...register('licensingAuthority', { required: 'Licensing authority is required' })} />
            <div className="auth-form-grid">
              <AuthField label="Consultation fee (JOD)" type="number" min="0" step="0.01" placeholder="50.00"
                error={errors.consultationFee?.message} {...register('consultationFee', { min: { value: 0, message: 'Fee cannot be negative' } })} />
              <AuthField label="Phone number" type="tel" autoComplete="tel" maxLength={20} {...register('phoneNumber')} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="gender">Gender</label>
              <select id="gender" className="form-input" {...register('gender')}>
                <option value="">Select gender…</option>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <AuthField label="Profile picture URL" type="url" maxLength={1000} placeholder="https://example.com/my-photo.jpg" {...register('profilePictureUrl')} />
            {profilePicUrl && <img key={profilePicUrl} src={profilePicUrl} className="auth-preview" alt="Profile preview" onError={e => { e.currentTarget.hidden = true; }} />}
            <div className="form-group">
              <label className="form-label" htmlFor="bio">Professional bio</label>
              <textarea className="form-input" id="bio" rows={3} maxLength={2000} placeholder="Describe your clinical background" {...register('bio')} />
            </div>
          </section>
        )}
        {error && <p role="alert" className="alert alert-error">{error}</p>}
        <p className="auth-hint">By signing up you agree to our Terms of Service and Privacy Policy.</p>
        <SubmitButton busy={loading}>{loading ? 'Creating account…' : 'Create account'}</SubmitButton>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
    </AuthLayout>
  );
}
