import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobById, toggleSaveJob, clearCurrentJob } from '../store/slices/jobSlice';
import { applyToJob } from '../store/slices/applicationSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';
import StatusBadge from '../components/common/StatusBadge';
import SkillMatchBox from '../components/jobs/SkillMatchBox';
import ReportModal from '../components/common/ReportModal';
import { formatDate } from '../utils/formatters';
import { getFileUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function JobDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { user } = useSelector((state) => state.auth);
  const { currentJob: job, loading, error } = useSelector((state) => state.jobs);

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [useSavedResume, setUseSavedResume] = useState(true);
  const [resumeFile, setResumeFile] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchJobById(id));
    return () => {
      dispatch(clearCurrentJob());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (job && !job.savedResumeUrl) {
      setUseSavedResume(false);
    } else if (job?.savedResumeUrl) {
      setUseSavedResume(true);
    }
  }, [job]);

  const handleToggleSave = async () => {
    try {
      const res = await dispatch(toggleSaveJob(job._id)).unwrap();
      showToast(res.isSaved ? 'Job saved to wishlist.' : 'Job removed from wishlist.', 'info');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('jobId', job._id);
    formData.append('coverNote', coverNote);
    formData.append('useSavedResume', String(useSavedResume));
    if (!useSavedResume) {
      if (!resumeFile) {
        showToast('Please select a PDF resume file.', 'warning');
        return;
      }
      formData.append('resume', resumeFile);
    }

    setSubmitting(true);
    try {
      await dispatch(applyToJob(formData)).unwrap();
      showToast('Application submitted successfully!', 'success');
      setShowApplyModal(false);
      dispatch(fetchJobById(id));
    } catch (err) {
      showToast(err, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading job details..." />;
  if (error) {
    return (
      <div className="container py-4">
        <ErrorAlert message={error} />
        <Link to="/jobs" className="btn btn-outline-primary btn-sm">
          Back to Jobs
        </Link>
      </div>
    );
  }
  if (!job) return null;

  const company = job.companyId || {};
  const isExpired = new Date(job.deadline) < new Date(new Date().setHours(0, 0, 0, 0));

  return (
    <div className="container py-4">
      <div className="mb-3">
        <Link to="/jobs" className="text-decoration-none small">
          <i className="bi bi-arrow-left me-1" />
          Back to Browse Jobs
        </Link>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card hs-card p-4 mb-4">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start gap-3 mb-3">
              <div className="d-flex align-items-center gap-3">
                {company.logo ? (
                  <img src={getFileUrl(company.logo)} alt={company.name} className="hs-logo-sm" />
                ) : (
                  <div className="hs-logo-sm d-flex align-items-center justify-content-center fw-bold text-primary fs-4">
                    {(company.name || 'C')[0]}
                  </div>
                )}
                <div>
                  <h2 className="fw-bold mb-1">{job.title}</h2>
                  <div className="text-muted">
                    {company.name} &bull; {job.location}
                  </div>
                </div>
              </div>
              <div className="d-flex gap-2 align-items-center">
                <StatusBadge status={job.status} />
                {user && (
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => setShowReportModal(true)}
                    title="Report Job"
                  >
                    <i className="bi bi-flag" />
                  </button>
                )}
              </div>
            </div>

            <div className="row g-2 py-3 border-top border-bottom mb-4 small">
              <div className="col-6 col-md-3">
                <div className="text-muted">Job Type</div>
                <div className="fw-semibold">{job.jobType}</div>
              </div>
              <div className="col-6 col-md-3">
                <div className="text-muted">Experience</div>
                <div className="fw-semibold">{job.experienceLevel}</div>
              </div>
              <div className="col-6 col-md-3">
                <div className="text-muted">Salary</div>
                <div className="fw-semibold text-success">{job.salaryRange || 'Competitive'}</div>
              </div>
              <div className="col-6 col-md-3">
                <div className="text-muted">Vacancies</div>
                <div className="fw-semibold">{job.vacancyCount}</div>
              </div>
            </div>

            <h5 className="fw-bold">Job Description</h5>
            <p className="text-secondary" style={{ whiteSpace: 'pre-line' }}>
              {job.description}
            </p>

            {job.responsibilities && (
              <>
                <h5 className="fw-bold mt-4">Key Responsibilities</h5>
                <p className="text-secondary" style={{ whiteSpace: 'pre-line' }}>
                  {job.responsibilities}
                </p>
              </>
            )}

            {job.qualifications && (
              <>
                <h5 className="fw-bold mt-4">Qualifications</h5>
                <p className="text-secondary" style={{ whiteSpace: 'pre-line' }}>
                  {job.qualifications}
                </p>
              </>
            )}

            <h5 className="fw-bold mt-4">Required Skills</h5>
            <div className="d-flex flex-wrap gap-2">
              {(job.requiredSkills || []).map((skill) => (
                <span key={skill} className="badge bg-primary-subtle text-primary border px-3 py-2">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card hs-card p-4 mb-4">
            <div className="mb-3 small text-muted">
              <div>
                <i className="bi bi-calendar-check me-2" />
                Deadline: <strong>{formatDate(job.deadline)}</strong>
              </div>
              <div className="mt-1">
                <i className="bi bi-people me-2" />
                Total Applicants: <strong>{job.applicantCount || 0}</strong>
              </div>
            </div>

            {user?.role === 'candidate' ? (
              <div className="d-grid gap-2">
                {job.hasApplied ? (
                  <div className="alert alert-info mb-0 text-center">
                    <div className="fw-bold">Already Applied</div>
                    <div className="small">
                      Current Status: <StatusBadge status={job.applicationStatus} />
                    </div>
                    <Link to="/candidate/applications" className="btn btn-sm btn-primary mt-2">
                      Track Application
                    </Link>
                  </div>
                ) : job.status !== 'open' || isExpired ? (
                  <button className="btn btn-secondary" disabled>
                    {isExpired ? 'Deadline Expired' : 'Position Closed'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    onClick={() => setShowApplyModal(true)}
                  >
                    <i className="bi bi-send me-2" />
                    Apply Now
                  </button>
                )}

                <button
                  type="button"
                  className={`btn ${job.isSaved ? 'btn-outline-danger' : 'btn-outline-secondary'}`}
                  onClick={handleToggleSave}
                >
                  <i className={`bi ${job.isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'} me-2`} />
                  {job.isSaved ? 'Remove from Saved Jobs' : 'Save Job for Later'}
                </button>
              </div>
            ) : !user ? (
              <div className="d-grid">
                <button className="btn btn-primary" onClick={() => navigate('/login')}>
                  Login as Candidate to Apply
                </button>
              </div>
            ) : null}

            {job.skillMatch && (
              <div className="mt-4">
                <SkillMatchBox skillMatch={job.skillMatch} />
              </div>
            )}
          </div>

          <div className="card hs-card p-4">
            <h6 className="fw-bold mb-2">About {company.name}</h6>
            <p className="small text-muted mb-2">{company.description}</p>
            <div className="small text-muted">
              <div>
                <strong>Industry:</strong> {company.industry}
              </div>
              <div>
                <strong>Location:</strong> {company.location}
              </div>
              {company.website && (
                <div>
                  <strong>Website:</strong>{' '}
                  <a href={company.website} target="_blank" rel="noreferrer">
                    {company.website}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15,23,42,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleApplySubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">Apply for {job.title}</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowApplyModal(false)}
                  />
                </div>
                <div className="modal-body">
                  {job.savedResumeUrl && (
                    <div className="form-check mb-2">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="resumeChoice"
                        id="useSaved"
                        checked={useSavedResume}
                        onChange={() => setUseSavedResume(true)}
                      />
                      <label className="form-check-label" htmlFor="useSaved">
                        Use saved profile resume ({job.savedResumeOriginalName || 'Resume.pdf'})
                      </label>
                    </div>
                  )}

                  <div className="form-check mb-3">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="resumeChoice"
                      id="uploadNew"
                      checked={!useSavedResume}
                      onChange={() => setUseSavedResume(false)}
                    />
                    <label className="form-check-label" htmlFor="uploadNew">
                      Upload a new PDF resume
                    </label>
                  </div>

                  {!useSavedResume && (
                    <div className="mb-3">
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        className="form-control"
                        onChange={(e) => setResumeFile(e.target.files[0])}
                        required
                      />
                      <div className="form-text">Only PDF files up to 5MB are allowed.</div>
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label">Cover Note (Optional)</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Briefly share why you are a good fit for this role..."
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowApplyModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ReportModal
        show={showReportModal}
        targetType="job"
        targetId={job._id}
        targetLabel={job.title}
        onClose={() => setShowReportModal(false)}
      />
    </div>
  );
}
