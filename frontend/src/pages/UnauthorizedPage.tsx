import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { logoutFromServer } from '../store/slices/authSlice';
import { AuthLayout } from './auth/AuthLayout';
import { DashboardIcon, LogoutIcon } from '../components/common/Icons';

export default function UnauthorizedPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAppSelector(s => s.auth);
  const handleLogout = async () => {
    await dispatch(logoutFromServer());
    navigate('/login', { replace: true });
  };

  return (
    <AuthLayout title="Access restricted" description={isAuthenticated
      ? 'Your account doesn’t have access to this page. Return to your dashboard or switch accounts.'
      : 'Sign in with an account that has access to this page.'}>
      {isAuthenticated ? (
        <>
          <p className="auth-hint">Signed in as {user?.email} ({user?.roles?.[0] || user?.role || 'User'})</p>
          <Link className="btn btn-primary auth-submit" to="/"><DashboardIcon /> Go to my dashboard</Link>
          <button className="btn btn-ghost auth-submit" type="button" onClick={handleLogout}>
            <LogoutIcon /> Sign out and switch accounts
          </button>
        </>
      ) : <Link to="/login" className="btn btn-primary auth-submit">Sign in</Link>}
    </AuthLayout>
  );
}
