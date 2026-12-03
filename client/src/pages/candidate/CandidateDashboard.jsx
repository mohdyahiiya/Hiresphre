import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyProfile } from '../../store/slices/profileSlice';
import { fetchMyApplications } from '../../store/slices/applicationSlice';
import { fetchMyInterviews } from '../../store/slices/interviewSlice';
import { fetchSavedJobs } from '../../store/slices/jobSlice';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

export default function CandidateDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { profile, loading: profileLoading } = useSelector((state) => state.profile);
  const { myApplications } = useSelector((state) => state.applications);
  const { items: interviews } = useSelector((state) => state.interviews);
  const { savedJobs } = useSelector((state) => state.jobs);

  useEffect(() => {
    dispatch(fetchMyProfile());
    dispatch(fetchMyApplications());
    dispatch(fetchMyInterviews());
    dispatch(fetchSavedJobs());
  }, [dispatch]);

  if (profileLoading && !profile) {
    return <LoadingSpinner text="Loading candidate dashboard..." />;
  }

  const completion = profile?.completionPercentage || 0;
  const upcomingInterviews = interviews.filter(
    (i) => i.status !== 'Cancelled' && i.status !== 'Completed'
  );

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
        <div>
          <h3 className="fw-bold mb-1">Welcome, {user?.name}</h3>
          <p className="text-muted small mb-0">
            Manage your profile, job applications, and upcoming interviews
          </p>
        </div>
        <Link to="/jobs" className="btn btn-primary">
          <i className="bi bi-search me-2" />
          Browse Open Jobs
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div>
                <div className="small text-muted fw-medium">Profile Completion</div>
                <div className="fs-3 fw-bold text-primary">{completion}%</div>
              </div>
              <span className="hs-icon-box bg-primary-subtle text-primary">
                <i className="bi bi-person-check" />
              </span>
            </div>
            <div className="progress mt-2" style={{ height: '6px' }}>
              <div className="progress-bar" style={{ width: `${completion}%` }} />
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Applications Submitted</div>
                <div className="fs-3 fw-bold">{myApplications.length}</div>
              </div>
              <span className="hs-icon-box bg-info-subtle text-info">
                <i className="bi bi-file-earmark-check" />
              </span>
            </div>
            <Link to="/candidate/applications" className="small text-decoration-none fw-medium">
              Track status &rarr;
            </Link>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Upcoming Interviews</div>
                <div className="fs-3 fw-bold text-warning">{upcomingInterviews.length}</div>
              </div>
              <span className="hs-icon-box bg-warning-subtle text-warning">
                <i className="bi bi-calendar-event" />
              </span>
            </div>
            <Link to="/candidate/interviews" className="small text-decoration-none fw-medium">
              View schedule &rarr;
            </Link>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="hs-stat-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <div>
                <div className="small text-muted fw-medium">Saved Jobs</div>
                <div className="fs-3 fw-bold text-success">{savedJobs.length}</div>
              </div>
              <span className="hs-icon-box bg-success-subtle text-success">
                <i className="bi bi-bookmark-heart" />
              </span>
            </div>
            <Link to="/candidate/saved" className="small text-decoration-none fw-medium">
              Open wishlist &rarr;
            </Link>
          </div>
        </div>
      </div>

      {completion < 80 && (
        <div className="alert alert-info d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-4">
          <div>
            <strong>Boost your profile!</strong> Complete your education, skills, projects, and PDF
            resume so recruiters can review you faster.
          </div>
          <Link to="/candidate/profile" className="btn btn-sm btn-primary text-nowrap">
            Update Profile
          </Link>
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card hs-card p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Recent Applications</h5>
              <Link to="/candidate/applications" className="small text-decoration-none">
                View all
              </Link>
            </div>
            {myApplications.length === 0 ? (
              <p className="text-muted small mb-0">You have not applied to any jobs yet.</p>
            ) : (
              <div className="list-group list-group-flush">
                {myApplications.slice(0, 5).map((app) => (
                  <div
                    key={app._id}
                    className="list-group-item px-0 d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <div className="fw-semibold">{app.jobId?.title || 'Job'}</div>
                      <div className="small text-muted">
                        {app.companyId?.name} &bull; Applied {formatDate(app.appliedAt)}
                      </div>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card hs-card p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Upcoming Interviews</h5>
              <Link to="/candidate/interviews" className="small text-decoration-none">
                View all
              </Link>
            </div>
            {upcomingInterviews.length === 0 ? (
              <p className="text-muted small mb-0">No upcoming interviews scheduled.</p>
            ) : (
              <div className="list-group list-group-flush">
                {upcomingInterviews.slice(0, 4).map((intv) => (
                  <div key={intv._id} className="list-group-item px-0">
                    <div className="d-flex justify-content-between">
                      <strong className="small">{intv.jobId?.title}</strong>
                      <StatusBadge status={intv.status} />
                    </div>
                    <div className="small text-muted">
                      Round {intv.round}: {intv.roundTitle} &bull; {formatDate(intv.date)} at{' '}
                      {intv.time}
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
