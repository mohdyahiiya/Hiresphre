import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from '../../store/slices/authSlice';
import ErrorAlert from '../../components/common/ErrorAlert';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('candidate');
  const [adminKey, setAdminKey] = useState('');
  const [localError, setLocalError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, loading, error } = useSelector((state) => state.auth);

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
    setLocalError('');

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    try {
      await dispatch(registerUser({ name, email, password, role, adminKey })).unwrap();
      showToast('Account created successfully!', 'success');
    } catch {
      // handled by Redux
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="hs-auth-card p-4 p-md-5">
            <div className="text-center mb-4">
              <div className="hs-icon-box bg-primary-subtle text-primary mx-auto mb-2" style={{ width: '54px', height: '54px', fontSize: '1.5rem' }}>
                <i className="bi bi-person-plus-fill" />
              </div>
              <h3 className="fw-bold mt-2 mb-1">Create Your Account</h3>
              <p className="text-muted small mb-0">Join HireSphere as a Candidate or Recruiter</p>
            </div>

            <ErrorAlert
              message={localError || error}
              onDismiss={() => {
                setLocalError('');
                dispatch(clearAuthError());
              }}
            />

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Enter your full name"
                />
              </div>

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
                <label className="form-label">Register As</label>
                <select
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="candidate">Job Seeker / Candidate</option>
                  <option value="recruiter">Recruiter / Employer</option>
                  <option value="admin">Admin (requires invite key if admin exists)</option>
                </select>
              </div>

              {role === 'admin' && (
                <div className="mb-3">
                  <label className="form-label">Admin Registration Key</label>
                  <input
                    type="password"
                    className="form-control"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    placeholder="Optional for first admin; required otherwise"
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Confirm Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Re-enter password"
                />
              </div>

              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? 'Creating account...' : 'Register'}
              </button>
            </form>

            <div className="text-center mt-3 small">
              Already have an account?{' '}
              <Link to="/login" className="text-decoration-none fw-semibold">
                Login here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
