import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminJobs, moderateAdminJob } from '../../store/slices/adminSlice';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export default function AdminJobsPage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { jobs } = useSelector((state) => state.admin);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    dispatch(fetchAdminJobs({ moderationStatus: filter }));
  }, [dispatch, filter]);

  const handleModerate = async (jobId, moderationStatus) => {
    try {
      await dispatch(moderateAdminJob({ id: jobId, moderationStatus })).unwrap();
      showToast(`Job moderation set to ${moderationStatus}.`, 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Job Posting',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.title}</div>
          <div className="small text-muted">
            {row.companyId?.name} &bull; {row.location}
          </div>
        </div>
      ),
    },
    {
      key: 'recruiter',
      label: 'Posted By',
      render: (row) => <span className="small">{row.recruiterId?.name}</span>,
    },
    {
      key: 'deadline',
      label: 'Deadline',
      render: (row) => <span className="small">{formatDate(row.deadline)}</span>,
    },
    {
      key: 'status',
      label: 'Job Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'moderationStatus',
      label: 'Moderation',
      render: (row) => <StatusBadge status={row.moderationStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="btn-group btn-group-sm">
          <button
            type="button"
            className="btn btn-outline-success"
            disabled={row.moderationStatus === 'approved'}
            onClick={() => handleModerate(row._id, 'approved')}
          >
            Approve
          </button>
          <button
            type="button"
            className="btn btn-outline-danger"
            disabled={row.moderationStatus === 'removed'}
            onClick={() => handleModerate(row._id, 'removed')}
          >
            Remove
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">Job Moderation</h3>
          <p className="text-muted small mb-0">Monitor, approve, or remove job postings</p>
        </div>
        <select
          className="form-select form-select-sm"
          style={{ width: 'auto' }}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All Jobs</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="removed">Removed</option>
        </select>
      </div>

      <DataTable columns={columns} data={jobs} emptyText="No jobs found." />
    </div>
  );
}
