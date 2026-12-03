import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPlatformAnalytics } from '../../store/slices/adminSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDateTime } from '../../utils/formatters';

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { analytics, loading } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchPlatformAnalytics());
  }, [dispatch]);

  if (loading && !analytics) return <LoadingSpinner text="Loading platform analytics..." />;

  const summary = analytics?.summary || {};
  const funnel = analytics?.applicationFunnel || {};
  const recentLogs = analytics?.recentLogs || [];

  return (
    <div>
      <h3 className="fw-bold mb-1">Admin Platform Analytics</h3>
      <p className="text-muted small mb-4">
        Monitor users, company verifications, job postings, and hiring activity across HireSphere
      </p>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Total Users</div>
                <div className="fs-3 fw-bold text-primary">{summary.totalUsers || 0}</div>
              </div>
              <span className="hs-icon-box bg-primary-subtle text-primary">
                <i className="bi bi-people" />
              </span>
            </div>
            <div className="small text-muted">
              Candidates: {summary.roleCounts?.candidate || 0} &bull; Recruiters:{' '}
              {summary.roleCounts?.recruiter || 0}
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Companies</div>
                <div className="fs-3 fw-bold">{summary.totalCompanies || 0}</div>
              </div>
              <span className="hs-icon-box bg-warning-subtle text-warning">
                <i className="bi bi-building" />
              </span>
            </div>
            <div className="small text-warning fw-semibold">
              Pending Verification: {summary.companyCounts?.pending || 0}
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Open Approved Jobs</div>
                <div className="fs-3 fw-bold text-success">{summary.openApprovedJobs || 0}</div>
              </div>
              <span className="hs-icon-box bg-success-subtle text-success">
                <i className="bi bi-briefcase-fill" />
              </span>
            </div>
            <div className="small text-muted">Total Jobs: {summary.totalJobs || 0}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Pending Reports</div>
                <div className="fs-3 fw-bold text-danger">{summary.pendingReports || 0}</div>
              </div>
              <span className="hs-icon-box bg-danger-subtle text-danger">
                <i className="bi bi-flag" />
              </span>
            </div>
            <Link to="/admin/reports" className="small text-decoration-none fw-medium">
              Review reports &rarr;
            </Link>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card hs-card p-3 h-100">
            <h5 className="fw-bold mb-3">
              Platform Hiring Funnel ({summary.totalApplications || 0} Applications)
            </h5>
            {Object.entries(funnel).map(([stage, count]) => {
              const pct = summary.totalApplications
                ? Math.round((count / summary.totalApplications) * 100)
                : 0;
              return (
                <div key={stage} className="mb-2">
                  <div className="d-flex justify-content-between small mb-1">
                    <span>{stage}</span>
                    <span className="fw-semibold">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="progress" style={{ height: '7px' }}>
                    <div className="progress-bar" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card hs-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Recent Activity Logs</h5>
              <Link to="/admin/reports" className="small text-decoration-none">
                View full logs
              </Link>
            </div>
            {recentLogs.length === 0 ? (
              <p className="small text-muted mb-0">No activity recorded yet.</p>
            ) : (
              <div className="list-group list-group-flush">
                {recentLogs.map((log) => (
                  <div key={log._id} className="list-group-item px-0 py-2 small">
                    <div className="fw-semibold">
                      {log.userId?.name || 'System'} ({log.userId?.role || 'system'}) &mdash;{' '}
                      {log.details || log.action}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {formatDateTime(log.timestamp)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
