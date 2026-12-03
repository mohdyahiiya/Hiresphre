import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminUsers, updateAdminUserStatus } from '../../store/slices/adminSlice';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export default function AdminUsersPage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { users } = useSelector((state) => state.admin);
  const { user: currentUser } = useSelector((state) => state.auth);

  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchAdminUsers({ role, status, search }));
  }, [dispatch, role, status, search]);

  const handleStatusChange = async (userId, nextStatus) => {
    try {
      await dispatch(updateAdminUserStatus({ id: userId, status: nextStatus })).unwrap();
      showToast(`User status changed to ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => <span className="badge bg-light text-dark border text-capitalize">{row.role}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'createdAt',
      label: 'Joined',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      label: 'Manage Status',
      render: (row) =>
        row._id === currentUser?._id ? (
          <span className="small text-muted">Current Admin</span>
        ) : (
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto' }}
            value={row.status}
            onChange={(e) => handleStatusChange(row._id, e.target.value)}
          >
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="deactivated">Deactivated</option>
          </select>
        ),
    },
  ];

  return (
    <div>
      <h3 className="fw-bold mb-1">Manage Users</h3>
      <p className="text-muted small mb-4">
        View candidates, recruiters, and manage account activation or suspension
      </p>

      <div className="card hs-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-5">
            <input
              className="form-control form-control-sm"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="candidate">Candidate</option>
              <option value="recruiter">Recruiter</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="deactivated">Deactivated</option>
            </select>
          </div>
        </div>
      </div>

      <DataTable columns={columns} data={users} emptyText="No users found." />
    </div>
  );
}
