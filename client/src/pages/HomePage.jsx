import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobs, toggleSaveJob } from '../store/slices/jobSlice';
import JobCard from '../components/jobs/JobCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useToast } from '../context/ToastContext';

export default function HomePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: jobs, loading } = useSelector((state) => state.jobs);
  const { showToast } = useToast();

  useEffect(() => {
    dispatch(fetchJobs({ limit: 6, sort: 'newest' }));
  }, [dispatch]);

  const handleToggleSave = async (jobId) => {
    try {
      const res = await dispatch(toggleSaveJob(jobId)).unwrap();
      showToast(res.isSaved ? 'Job saved to wishlist.' : 'Job removed from wishlist.', 'info');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  return (
    <div className="container py-4">
      <div className="hs-hero p-4 p-lg-5 mb-5">
        <div className="row align-items-center g-4">
          <div className="col-lg-8">
            <span className="badge bg-primary-subtle text-primary border border-primary-subtle mb-3 px-3 py-2 rounded-pill">
              <i className="bi bi-stars me-1" />
              Full-Stack Applicant Tracking System
            </span>
            <h1 className="display-5 fw-bold mb-3">
              Connect Talent with Opportunity on HireSphere
            </h1>
            <p className="lead text-light opacity-75 mb-4">
              Search verified job openings, build a rich candidate profile, track every interview
              round, and manage the entire hiring lifecycle in one place.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/jobs" className="btn btn-light btn-lg fw-semibold text-primary px-4 shadow-sm">
                <i className="bi bi-search me-2" />
                Explore Open Jobs
              </Link>
              {!user && (
                <Link to="/register" className="btn btn-outline-light btn-lg px-4">
                  Create Free Account
                </Link>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="hs-hero-glass p-4">
              <div className="d-flex align-items-center gap-2 mb-3">
                <span className="hs-icon-box bg-primary-subtle text-primary">
                  <i className="bi bi-diagram-3-fill" />
                </span>
                <h6 className="fw-bold mb-0">Complete Recruitment Lifecycle</h6>
              </div>
              <ul className="list-unstyled mb-0 small d-flex flex-column gap-2">
                <li className="d-flex align-items-center">
                  <i className="bi bi-check-circle-fill text-success me-2" />
                  <span>Verified Company &amp; Job Moderation</span>
                </li>
                <li className="d-flex align-items-center">
                  <i className="bi bi-check-circle-fill text-success me-2" />
                  <span>PDF Resume Upload &amp; Skill Matching</span>
                </li>
                <li className="d-flex align-items-center">
                  <i className="bi bi-check-circle-fill text-success me-2" />
                  <span>Multi-Round Interview Scheduling</span>
                </li>
                <li className="d-flex align-items-center">
                  <i className="bi bi-check-circle-fill text-success me-2" />
                  <span>100-Point Scorecard Evaluation &amp; Offer Letters</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="fw-bold mb-0">Latest Job Openings</h3>
          <p className="text-muted small mb-0">Live positions posted by verified companies</p>
        </div>
        <Link to="/jobs" className="btn btn-outline-primary btn-sm">
          View All Jobs <i className="bi bi-arrow-right ms-1" />
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading latest jobs..." />
      ) : jobs.length === 0 ? (
        <div className="card hs-card p-5 text-center text-muted">
          <i className="bi bi-briefcase fs-1 mb-2" />
          <h5>No active jobs posted yet</h5>
          <p className="mb-0 small">
            Register as a Recruiter to create a company profile and publish job openings.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {jobs.map((job) => (
            <div key={job._id} className="col-md-6 col-lg-4">
              <JobCard
                job={job}
                isCandidate={user?.role === 'candidate'}
                onToggleSave={handleToggleSave}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
