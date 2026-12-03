import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, reactivateUser, clearAuthError } from '../../store/slices/authSlice';
import ErrorAlert from '../../components/common/ErrorAlert';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, loading, error, deactivatedPrompt } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user) {
      const target =
        user.role === 'admin' ? '/admin' : user.role === 'recruiter' ? '/recruiter' : '/candidate';
      navigate(target, { replace: true });
    }
    return () => {
      dispatch(clearAuthError());
    };
  }, [user, navigate, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await dispatch(loginUser({ email, password })).unwrap();
      showToast(`Welcome back, ${res.user.name}!`, 'success');
    } catch {
      // handled in Redux state
    }
  };

  const handleReactivate = async () => {
    try {
      await dispatch(reactivateUser({ email, password })).unwrap();
      showToast('Account reactivated successfully!', 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="hs-auth-card p-4 p-md-5">
            <div className="text-center mb-4">
              <div className="hs-icon-box bg-primary-subtle text-primary mx-auto mb-2" style={{ width: '54px', height: '54px', fontSize: '1.5rem' }}>
                <i className="bi bi-briefcase-fill" />
              </div>
              <h3 className="fw-bold mt-2 mb-1">Sign in to HireSphere</h3>
              <p className="text-muted small mb-0">Access your Candidate, Recruiter, or Admin portal</p>
            </div>

            <ErrorAlert message={error} onDismiss={() => dispatch(clearAuthError())} />

            {deactivatedPrompt && (
              <div className="alert alert-warning d-flex justify-content-between align-items-center">
                <span className="small">Want to reactivate your account now?</span>
                <button
                  type="button"
                  className="btn btn-sm btn-warning fw-semibold"
                  onClick={handleReactivate}
                >
                  Reactivate
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                />
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between">
                  <label className="form-label">Password</label>
                  <Link to="/forgot-password" className="small text-decoration-none">
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                />
              </div>

              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? 'Signing in...' : 'Login'}
              </button>
            </form>

            <div className="text-center mt-3 small">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-decoration-none fw-semibold">
                Register here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
