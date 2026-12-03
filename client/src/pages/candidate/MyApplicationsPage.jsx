import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyApplications } from '../../store/slices/applicationSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { downloadOfferLetter } from '../../utils/offerLetterHelper';
import { getFileUrl } from '../../services/api';

export default function MyApplicationsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { myApplications, loading } = useSelector((state) => state.applications);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    dispatch(fetchMyApplications());
  }, [dispatch]);

  if (loading) return <LoadingSpinner text="Loading your applications..." />;

  return (
    <div>
      <h3 className="fw-bold mb-1">My Applications</h3>
      <p className="text-muted small mb-4">
        Track your application progress, status timeline, and recruiter feedback
      </p>

      {myApplications.length === 0 ? (
        <div className="card hs-card p-5 text-center text-muted">
          <i className="bi bi-file-earmark-text fs-1 mb-2" />
          <h6>No applications submitted yet</h6>
          <Link to="/jobs" className="btn btn-primary btn-sm mt-2">
            Find Jobs to Apply
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {myApplications.map((app) => {
            const isOpen = expandedId === app._id;
            return (
              <div key={app._id} className="card hs-card p-3">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
                  <div>
                    <h5 className="fw-bold mb-1">
                      <Link
                        to={`/jobs/${app.jobId?._id}`}
                        className="text-decoration-none text-dark"
                      >
                        {app.jobId?.title || 'Job Posting'}
                      </Link>
                    </h5>
                    <div className="small text-muted">
                      {app.companyId?.name} &bull; {app.jobId?.location} &bull; Applied on{' '}
                      {formatDate(app.appliedAt)}
                    </div>
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <StatusBadge status={app.status} />
                    {app.status === 'Selected' && (
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() =>
                          downloadOfferLetter({
                            candidateName: user.name,
                            candidateEmail: user.email,
                            job: app.jobId,
                            company: app.companyId,
                            application: app,
                          })
                        }
                      >
                        <i className="bi bi-download me-1" />
                        Offer Letter
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => setExpandedId(isOpen ? null : app._id)}
                    >
                      {isOpen ? 'Hide Details' : 'Timeline & Feedback'}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-3 pt-3 border-top">
                    <div className="row g-4">
                      <div className="col-md-6">
                        <h6 className="fw-bold mb-3">Status History</h6>
                        {(app.statusHistory || []).map((hist, idx) => (
                          <div key={idx} className="hs-timeline-item">
                            <div className="fw-semibold small">{hist.status}</div>
                            <div className="small text-muted">{hist.note}</div>
                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                              {formatDateTime(hist.updatedAt)}
                            </div>
                          </div>
                        ))}
                        <div className="small mt-2">
                          <strong>Submitted Resume:</strong>{' '}
                          <a href={getFileUrl(app.resumeUrl)} target="_blank" rel="noreferrer">
                            {app.resumeOriginalName}
                          </a>
                        </div>
                      </div>

                      <div className="col-md-6">
                        <h6 className="fw-bold mb-3">Interview Feedback &amp; Remarks</h6>
                        {app.feedbacks && app.feedbacks.length > 0 ? (
                          app.feedbacks.map((fb) => (
                            <div key={fb._id} className="border rounded p-2 mb-2 bg-light small">
                              <div className="d-flex justify-content-between">
                                <strong>Round {fb.round}</strong>
                                <span className="badge bg-primary">
                                  Score: {fb.totalScore}/100 &bull; {fb.recommendation}
                                </span>
                              </div>
                              <p className="mb-0 mt-1 text-muted">{fb.comments}</p>
                            </div>
                          ))
                        ) : (
                          <p className="small text-muted">No interview evaluation feedback yet.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
