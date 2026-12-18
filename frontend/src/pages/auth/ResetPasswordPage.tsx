import { AuthField, AuthLayout, SubmitButton } from './AuthLayout';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../../api/client';

interface ResetPasswordForm {
  email: string;
  newPassword: string;
  confirmNewPassword: string;
}

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const token = searchParams.get('token') ?? '';
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<ResetPasswordForm>({
    defaultValues: { email: searchParams.get('email') ?? '' }
  });
  const newPassword = watch('newPassword');

  const onSubmit = async (form: ResetPasswordForm) => {
    setError(null);
    if (!token) {
      setError('This reset link is invalid or incomplete. Request a new link to continue.');
      return;
    }

    try {
      await api.post('/auth/reset-password', { ...form, token });
      setCompleted(true);
    } catch (requestError: any) {
      setError(requestError.response?.data?.message || 'This reset link is invalid or has expired.');
    }
  };

  return (
    <AuthLayout title={completed ? 'Password updated' : 'Reset your password'}
      description={completed ? 'You can now sign in with your new password.' : 'Use at least eight characters, including uppercase and lowercase letters, a number and a symbol.'}>
      {!completed && (
        <form onSubmit={handleSubmit(onSubmit)}>
          <AuthField label="Email address" type="email" autoComplete="email" placeholder="you@example.com"
            error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
          <AuthField label="New password" type="password" autoComplete="new-password" placeholder="At least 8 characters"
            error={errors.newPassword?.message} {...register('newPassword', { required: 'A new password is required', minLength: { value: 8, message: 'Use at least 8 characters' } })} />
          <AuthField label="Confirm new password" type="password" autoComplete="new-password" placeholder="Repeat your password"
            error={errors.confirmNewPassword?.message} {...register('confirmNewPassword', { required: 'Please confirm your password', validate: value => value === newPassword || 'Passwords do not match' })} />
          {error && <p role="alert" className="alert alert-error">{error} <Link to="/forgot-password">Request a new link</Link></p>}
          <SubmitButton busy={isSubmitting}>{isSubmitting ? 'Resetting password…' : 'Reset password'}</SubmitButton>
        </form>
      )}
      <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
    </AuthLayout>
  );
}
