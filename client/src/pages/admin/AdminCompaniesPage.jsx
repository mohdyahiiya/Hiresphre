import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminCompanies, verifyAdminCompany } from '../../store/slices/adminSlice';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { useToast } from '../../context/ToastContext';

export default function AdminCompaniesPage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { companies } = useSelector((state) => state.admin);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    dispatch(fetchAdminCompanies({ verificationStatus: filter }));
  }, [dispatch, filter]);

  const handleVerify = async (companyId, verificationStatus) => {
    let rejectionReason = '';
    if (verificationStatus === 'rejected') {
      rejectionReason = window.prompt('Optional rejection reason:') || '';
    }
    try {
      await dispatch(
        verifyAdminCompany({ id: companyId, verificationStatus, rejectionReason })
      ).unwrap();
      showToast(`Company ${verificationStatus}!`, 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Company',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.name}</div>
          <div className="small text-muted">
            {row.industry} &bull; {row.location}
          </div>
        </div>
      ),
    },
    {
      key: 'recruiter',
      label: 'Recruiter',
      render: (row) => (
        <div className="small">
          <div>{row.recruiterId?.name}</div>
          <div className="text-muted">{row.recruiterId?.email}</div>
        </div>
      ),
    },
    {
      key: 'verificationStatus',
      label: 'Status',
      render: (row) => <StatusBadge status={row.verificationStatus} />,
    },
    {
      key: 'actions',
      label: 'Verification Actions',
      render: (row) => (
        <div className="btn-group btn-group-sm">
          <button
            type="button"
            className="btn btn-outline-success"
            disabled={row.verificationStatus === 'approved'}
            onClick={() => handleVerify(row._id, 'approved')}
          >
            Approve
          </button>
          <button
            type="button"
            className="btn btn-outline-danger"
            disabled={row.verificationStatus === 'rejected'}
            onClick={() => handleVerify(row._id, 'rejected')}
          >
            Reject
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">Company Verification</h3>
          <p className="text-muted small mb-0">Approve or reject company registrations</p>
        </div>
        <select
          className="form-select form-select-sm"
          style={{ width: 'auto' }}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All Companies</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <DataTable columns={columns} data={companies} emptyText="No companies registered yet." />
    </div>
  );
}
