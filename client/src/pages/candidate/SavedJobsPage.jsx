import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSavedJobs, toggleSaveJob } from '../../store/slices/jobSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export default function SavedJobsPage() {
  const dispatch = useDispatch();
  const { savedJobs, loading } = useSelector((state) => state.jobs);
  const { showToast } = useToast();

  useEffect(() => {
    dispatch(fetchSavedJobs());
  }, [dispatch]);

  const handleRemove = async (jobId) => {
    try {
      await dispatch(toggleSaveJob(jobId)).unwrap();
      showToast('Removed from saved jobs.', 'info');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  if (loading) return <LoadingSpinner text="Loading saved jobs..." />;

  return (
    <div>
      <h3 className="fw-bold mb-1">Saved Jobs (Wishlist)</h3>
      <p className="text-muted small mb-4">Jobs you bookmarked for later review</p>

      {savedJobs.length === 0 ? (
        <div className="card hs-card p-5 text-center text-muted">
          <i className="bi bi-bookmark fs-1 mb-2" />
          <h6>No saved jobs yet</h6>
          <Link to="/jobs" className="btn btn-primary btn-sm mt-2">
            Browse Open Jobs
          </Link>
        </div>
      ) : (
        <div className="row g-3">
          {savedJobs.map(({ _id, jobId: job }) => (
            <div key={_id} className="col-md-6">
              <div className="card hs-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h5 className="fw-bold mb-1">{job.title}</h5>
                    <div className="small text-muted">
                      {job.companyId?.name} &bull; {job.location}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => handleRemove(job._id)}
                    title="Remove"
                  >
                    <i className="bi bi-trash" />
                  </button>
                </div>
                <div className="small text-muted mt-2">
                  {job.jobType} &bull; Deadline: {formatDate(job.deadline)}
                </div>
                <div className="mt-3">
                  <Link to={`/jobs/${job._id}`} className="btn btn-sm btn-primary">
                    View &amp; Apply
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
