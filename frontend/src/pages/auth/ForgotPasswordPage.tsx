import { AuthField, AuthLayout, SubmitButton } from './AuthLayout';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../../api/client';

interface ForgotPasswordForm {
  email: string;
}

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotPasswordForm>();

  const onSubmit = async ({ email }: ForgotPasswordForm) => {
    setError(null);
    try {
      await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
    } catch {
      setError('We could not start a password reset. Please try again shortly.');
    }
  };

  return (
    <AuthLayout title={submitted ? 'Check your inbox' : 'Forgot password?'}
      description={submitted ? 'If that email is registered with CarePoint, you’ll receive a password reset link.' : 'Enter the email address you use for CarePoint to request a reset link.'}>
      {submitted ? (
        <p role="status" className="alert alert-success">Check your spam folder if you don’t see the email.</p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          <AuthField label="Email address" type="email" autoComplete="email" placeholder="you@example.com"
            error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
          {error && <p role="alert" className="alert alert-error">{error}</p>}
          <SubmitButton busy={isSubmitting}>{isSubmitting ? 'Sending link…' : 'Send reset link'}</SubmitButton>
        </form>
      )}
      <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
    </AuthLayout>
  );
}
