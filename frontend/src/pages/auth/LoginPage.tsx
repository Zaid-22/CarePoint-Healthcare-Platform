import { AuthField, AuthLayout, SubmitButton } from './AuthLayout';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { login, clearError } from '../../store/slices/authSlice';
import type { LoginRequest } from '../../types';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useAppSelector((s) => s.auth);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginRequest>();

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

  const onSubmit = (data: LoginRequest) => {
    dispatch(login(data));
  };

  return (
    <AuthLayout title="Welcome back" description="Sign in to your CarePoint account.">
      <form onSubmit={handleSubmit(onSubmit)}>
        {error && <p role="alert" className="alert alert-error">{error}</p>}
        <AuthField label="Email address" type="email" autoComplete="email" placeholder="you@example.com"
          error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
        <AuthField label="Password" type="password" autoComplete="current-password" placeholder="Enter your password"
          action={<Link to="/forgot-password">Forgot password?</Link>}
          error={errors.password?.message} {...register('password', { required: 'Password is required' })} />
        <SubmitButton busy={loading}>{loading ? 'Signing in…' : 'Sign in'}</SubmitButton>
      </form>
      <p className="auth-switch">New to CarePoint? <Link to="/register">Create an account</Link></p>
    </AuthLayout>
  );
}
