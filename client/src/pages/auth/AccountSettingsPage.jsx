import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateAccount, deactivateAccount } from '../../store/slices/authSlice';
import ErrorAlert from '../../components/common/ErrorAlert';
import ConfirmModal from '../../components/common/ConfirmModal';
import { useToast } from '../../context/ToastContext';

export default function AccountSettingsPage() {
  const { user, loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await dispatch(
        updateAccount({
          name,
          email,
          ...(newPassword ? { currentPassword, newPassword } : {}),
        })
      ).unwrap();
      setCurrentPassword('');
      setNewPassword('');
      showToast('Account settings updated!', 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const handleDeactivate = async () => {
    try {
      await dispatch(deactivateAccount()).unwrap();
      setShowConfirm(false);
      showToast('Account deactivated. You can reactivate it anytime on login.', 'info');
      navigate('/login');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  return (
    <div className="container-fluid p-0">
      <h3 className="fw-bold mb-1">Account Settings</h3>
      <p className="text-muted small mb-4">Manage your login credentials and account status</p>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card hs-card p-4">
            <h5 className="fw-bold mb-3">Profile &amp; Security</h5>
            <ErrorAlert message={error} />
            <form onSubmit={handleUpdate}>
              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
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
                />
              </div>
              <hr className="my-4" />
              <h6 className="fw-bold mb-3">Change Password (Optional)</h6>
              <div className="mb-3">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={6}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card hs-card border-danger p-4">
            <h5 className="fw-bold text-danger mb-2">Account Activation / Deactivation</h5>
            <p className="small text-muted mb-3">
              Deactivating your account logs you out and hides your active sessions until you
              choose to reactivate on login.
            </p>
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={() => setShowConfirm(true)}
            >
              Deactivate My Account
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        show={showConfirm}
        title="Deactivate Account"
        message="Are you sure you want to deactivate your account? You can reactivate it later from the login screen."
        confirmText="Deactivate"
        onConfirm={handleDeactivate}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
