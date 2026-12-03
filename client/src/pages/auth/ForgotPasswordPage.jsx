import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import ErrorAlert from '../../components/common/ErrorAlert';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetInfo, setResetInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResetInfo(null);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setResetInfo(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card hs-card p-4">
            <h3 className="fw-bold mb-2">Forgot Password</h3>
            <p className="text-muted small mb-4">
              Enter your registered email address to generate a password reset link.
            </p>

            <ErrorAlert message={error} onDismiss={() => setError('')} />

            {resetInfo && (
              <div className="alert alert-success">
                <div className="fw-semibold">{resetInfo.message}</div>
                {resetInfo.data?.resetToken && (
                  <div className="mt-2 small">
                    <div>Development Reset Link:</div>
                    <Link
                      to={`/reset-password/${resetInfo.data.resetToken}`}
                      className="fw-bold text-break"
                    >
                      Click here to reset password
                    </Link>
                  </div>
                )}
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
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? 'Processing...' : 'Generate Reset Link'}
              </button>
            </form>

            <div className="text-center mt-3 small">
              <Link to="/login" className="text-decoration-none">
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
