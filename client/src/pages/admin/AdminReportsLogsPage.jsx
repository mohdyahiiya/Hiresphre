import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminReports, resolveAdminReport, fetchAdminLogs } from '../../store/slices/adminSlice';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDateTime } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export default function AdminReportsLogsPage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { reports, logs } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchAdminReports());
    dispatch(fetchAdminLogs());
  }, [dispatch]);

  const handleReportAction = async (id, status) => {
    try {
      await dispatch(resolveAdminReport({ id, status, adminNote: `Marked ${status} by Admin` })).unwrap();
      showToast(`Report marked as ${status}.`, 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const reportColumns = [
    {
      key: 'targetType',
      label: 'Target',
      render: (row) => (
        <div className="small">
          <span className="badge bg-secondary text-uppercase me-1">{row.targetType}</span>
          <strong>{row.targetDetails?.title || row.targetDetails?.name || row.targetId}</strong>
        </div>
      ),
    },
    {
      key: 'reason',
      label: 'Reason & Details',
      render: (row) => (
        <div className="small">
          <div className="fw-semibold">{row.reason}</div>
          <div className="text-muted">{row.description}</div>
        </div>
      ),
    },
    {
      key: 'reporter',
      label: 'Reported By',
      render: (row) => <span className="small">{row.reporterId?.name}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Review',
      render: (row) => (
        <div className="btn-group btn-group-sm">
          <button
            type="button"
            className="btn btn-outline-success"
            onClick={() => handleReportAction(row._id, 'resolved')}
          >
            Resolve
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => handleReportAction(row._id, 'dismissed')}
          >
            Dismiss
          </button>
        </div>
      ),
    },
  ];

  const logColumns = [
    {
      key: 'user',
      label: 'User',
      render: (row) => (
        <span className="small">
          {row.userId?.name || 'System'} ({row.userId?.role || 'system'})
        </span>
      ),
    },
    { key: 'action', label: 'Action' },
    { key: 'details', label: 'Details' },
    {
      key: 'timestamp',
      label: 'Time',
      render: (row) => <span className="small">{formatDateTime(row.timestamp)}</span>,
    },
  ];

  return (
    <div>
      <h3 className="fw-bold mb-1">Reports &amp; Activity Logs</h3>
      <p className="text-muted small mb-4">
        Review reported jobs and users and audit platform-wide activity
      </p>

      <h5 className="fw-bold mb-3">Reported Jobs &amp; Users</h5>
      <div className="mb-5">
        <DataTable columns={reportColumns} data={reports} emptyText="No reports submitted." />
      </div>

      <h5 className="fw-bold mb-3">Platform Activity Logs</h5>
      <DataTable columns={logColumns} data={logs} emptyText="No activity logs recorded yet." />
    </div>
  );
}
