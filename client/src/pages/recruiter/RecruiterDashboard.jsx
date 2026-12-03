import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRecruiterAnalytics } from '../../store/slices/applicationSlice';
import { fetchMyCompany } from '../../store/slices/companySlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import DataTable from '../../components/common/DataTable';
import { formatDateTime } from '../../utils/formatters';

export default function RecruiterDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { myCompany } = useSelector((state) => state.companies);
  const { recruiterAnalytics, loading } = useSelector((state) => state.applications);

  useEffect(() => {
    dispatch(fetchMyCompany());
    dispatch(fetchRecruiterAnalytics());
  }, [dispatch]);

  if (loading && !recruiterAnalytics) {
    return <LoadingSpinner text="Loading recruitment analytics..." />;
  }

  const summary = recruiterAnalytics?.summary || {};
  const statusBreakdown = recruiterAnalytics?.statusBreakdown || {};
  const applicationsPerJob = recruiterAnalytics?.applicationsPerJob || [];
  const recentLogs = recruiterAnalytics?.recentLogs || [];

  const jobColumns = [
    { key: 'jobTitle', label: 'Job Title' },
    {
      key: 'jobStatus',
      label: 'Status',
      render: (row) => <StatusBadge status={row.jobStatus} />,
    },
    { key: 'totalApplications', label: 'Total Applicants' },
    { key: 'shortlisted', label: 'Shortlisted' },
    { key: 'selected', label: 'Selected' },
    {
      key: 'actions',
      label: 'Manage',
      render: (row) => (
        <Link to={`/recruiter/jobs/${row._id}/applicants`} className="btn btn-sm btn-outline-primary">
          Review Applicants
        </Link>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
        <div>
          <h3 className="fw-bold mb-1">Recruiter Overview</h3>
          <p className="text-muted small mb-0">Welcome, {user?.name}</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/recruiter/company" className="btn btn-outline-secondary btn-sm">
            Company Profile
          </Link>
          <Link to="/recruiter/jobs" className="btn btn-primary btn-sm">
            + Manage Jobs
          </Link>
        </div>
      </div>

      {!myCompany ? (
        <div className="alert alert-warning d-flex justify-content-between align-items-center mb-4">
          <span>
            <strong>Action Required:</strong> Register your company profile before posting jobs.
          </span>
          <Link to="/recruiter/company" className="btn btn-sm btn-warning fw-semibold">
            Register Company
          </Link>
        </div>
      ) : myCompany.verificationStatus !== 'approved' ? (
        <div className="alert alert-info mb-4">
          <strong>Company Verification Status:</strong>{' '}
          <StatusBadge status={myCompany.verificationStatus} /> &mdash;{' '}
          {myCompany.verificationStatus === 'pending'
            ? 'An administrator will review and approve your company shortly.'
            : myCompany.rejectionReason || 'Please update your company details.'}
        </div>
      ) : null}

      {/* Summary Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Active Jobs</div>
                <div className="fs-3 fw-bold text-primary">{summary.activeJobs || 0}</div>
              </div>
              <span className="hs-icon-box bg-primary-subtle text-primary">
                <i className="bi bi-briefcase" />
              </span>
            </div>
            <div className="small text-muted">Total posted: {summary.totalJobs || 0}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Total Applications</div>
                <div className="fs-3 fw-bold">{summary.totalApplications || 0}</div>
              </div>
              <span className="hs-icon-box bg-info-subtle text-info">
                <i className="bi bi-people" />
              </span>
            </div>
            <div className="small text-muted">Across all jobs</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Upcoming Interviews</div>
                <div className="fs-3 fw-bold text-warning">{summary.upcomingInterviews || 0}</div>
              </div>
              <span className="hs-icon-box bg-warning-subtle text-warning">
                <i className="bi bi-calendar2-week" />
              </span>
            </div>
            <Link to="/recruiter/interviews" className="small text-decoration-none fw-medium">
              Open schedule &rarr;
            </Link>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Selection Rate</div>
                <div className="fs-3 fw-bold text-success">{summary.selectionRate || 0}%</div>
              </div>
              <span className="hs-icon-box bg-success-subtle text-success">
                <i className="bi bi-award" />
              </span>
            </div>
            <div className="small text-muted">{summary.selectedCount || 0} selected</div>
          </div>
        </div>
      </div>

      {/* Pipeline Funnel & Recent Activity */}
      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="card hs-card p-3 h-100">
            <h5 className="fw-bold mb-3">Hiring Funnel Breakdown</h5>
            {Object.entries(statusBreakdown).map(([stage, count]) => {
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
            <h5 className="fw-bold mb-3">Recent Activity History</h5>
            {recentLogs.length === 0 ? (
              <p className="small text-muted mb-0">No recent activity logged yet.</p>
            ) : (
              <div className="list-group list-group-flush">
                {recentLogs.map((log) => (
                  <div key={log._id} className="list-group-item px-0 py-2 small">
                    <div className="fw-semibold">{log.details || log.action}</div>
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

      <h5 className="fw-bold mb-3">Applications Per Job</h5>
      <DataTable
        columns={jobColumns}
        data={applicationsPerJob}
        emptyText="No applications received for your jobs yet."
      />
    </div>
  );
}
