import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMyInterviews,
  updateInterview,
  cancelInterview,
  submitFeedback,
} from '../../store/slices/interviewSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export default function RecruiterInterviewsPage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { items: interviews, loading } = useSelector((state) => state.interviews);

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: '', time: '', meetingLink: '', location: '' });

  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [ratings, setRatings] = useState({
    technicalKnowledge: 20,
    problemSolving: 18,
    communication: 15,
    practicalSkills: 12,
    confidenceApproach: 8,
  });
  const [comments, setComments] = useState('');
  const [recommendation, setRecommendation] = useState('Hire');
  const [finalDecision, setFinalDecision] = useState('');

  useEffect(() => {
    dispatch(fetchMyInterviews());
  }, [dispatch]);

  const totalScore =
    Number(ratings.technicalKnowledge || 0) +
    Number(ratings.problemSolving || 0) +
    Number(ratings.communication || 0) +
    Number(ratings.practicalSkills || 0) +
    Number(ratings.confidenceApproach || 0);

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(
        updateInterview({
          id: rescheduleTarget._id,
          data: { ...rescheduleForm, status: 'Rescheduled' },
        })
      ).unwrap();
      showToast('Interview rescheduled!', 'success');
      setRescheduleTarget(null);
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const handleCancel = async (id) => {
    try {
      await dispatch(cancelInterview(id)).unwrap();
      showToast('Interview cancelled.', 'info');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(
        submitFeedback({
          interviewId: feedbackTarget._id,
          ratings,
          comments,
          recommendation,
          finalDecision,
        })
      ).unwrap();
      showToast('Interview evaluation submitted!', 'success');
      setFeedbackTarget(null);
      setComments('');
      setFinalDecision('');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  if (loading && interviews.length === 0) return <LoadingSpinner text="Loading interviews..." />;

  return (
    <div>
      <h3 className="fw-bold mb-1">Interviews &amp; Evaluation</h3>
      <p className="text-muted small mb-4">
        Manage scheduled interviews, reschedule rounds, and submit 100-point scorecards
      </p>

      {interviews.length === 0 ? (
        <div className="card hs-card p-5 text-center text-muted">
          <i className="bi bi-calendar2-week fs-1 mb-2" />
          <h6>No interviews scheduled yet</h6>
          <p className="small mb-0">
            Open any job&apos;s applicants list to schedule interviews with candidates.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {interviews.map((intv) => (
            <div key={intv._id} className="col-md-6">
              <div className="card hs-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h5 className="fw-bold mb-0">{intv.candidateId?.name}</h5>
                    <div className="small text-muted">
                      {intv.jobId?.title} &bull; Round {intv.round}: {intv.roundTitle}
                    </div>
                  </div>
                  <StatusBadge status={intv.status} />
                </div>

                <div className="small mb-3">
                  <div>
                    <strong>Date &amp; Time:</strong> {formatDate(intv.date)} at {intv.time}
                  </div>
                  <div>
                    <strong>Mode:</strong> {intv.interviewType} &bull; <strong>Interviewer:</strong>{' '}
                    {intv.interviewerName}
                  </div>
                  {intv.meetingLink && (
                    <div>
                      <strong>Link:</strong>{' '}
                      <a href={intv.meetingLink} target="_blank" rel="noreferrer">
                        {intv.meetingLink}
                      </a>
                    </div>
                  )}
                </div>

                {intv.status !== 'Cancelled' && (
                  <div className="mt-auto pt-2 border-top d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setFeedbackTarget(intv)}
                    >
                      Evaluate / Scorecard
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => {
                        setRescheduleTarget(intv);
                        setRescheduleForm({
                          date: new Date(intv.date).toISOString().split('T')[0],
                          time: intv.time,
                          meetingLink: intv.meetingLink || '',
                          location: intv.location || '',
                        });
                      }}
                    >
                      Reschedule
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleCancel(intv._id)}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15,23,42,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleRescheduleSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">Reschedule Interview</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setRescheduleTarget(null)}
                  />
                </div>
                <div className="modal-body">
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label">New Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={rescheduleForm.date}
                        onChange={(e) =>
                          setRescheduleForm({ ...rescheduleForm, date: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">New Time</label>
                      <input
                        type="time"
                        className="form-control"
                        value={rescheduleForm.time}
                        onChange={(e) =>
                          setRescheduleForm({ ...rescheduleForm, time: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Meeting Link</label>
                      <input
                        className="form-control"
                        value={rescheduleForm.meetingLink}
                        onChange={(e) =>
                          setRescheduleForm({ ...rescheduleForm, meetingLink: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Location</label>
                      <input
                        className="form-control"
                        value={rescheduleForm.location}
                        onChange={(e) =>
                          setRescheduleForm({ ...rescheduleForm, location: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setRescheduleTarget(null)}
                  >
                    Close
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Evaluation Scorecard Modal */}
      {feedbackTarget && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15,23,42,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleFeedbackSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">
                    Evaluation Scorecard &mdash; {feedbackTarget.candidateId?.name}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setFeedbackTarget(null)}
                  />
                </div>
                <div className="modal-body">
                  <div className="alert alert-primary d-flex justify-content-between align-items-center py-2">
                    <span className="fw-semibold">Total Calculated Score</span>
                    <span className="fs-5 fw-bold">{totalScore} / 100</span>
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small">Technical Knowledge (0-30)</label>
                      <input
                        type="number"
                        min="0"
                        max="30"
                        className="form-control form-control-sm"
                        value={ratings.technicalKnowledge}
                        onChange={(e) =>
                          setRatings({ ...ratings, technicalKnowledge: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small">Problem Solving (0-25)</label>
                      <input
                        type="number"
                        min="0"
                        max="25"
                        className="form-control form-control-sm"
                        value={ratings.problemSolving}
                        onChange={(e) =>
                          setRatings({ ...ratings, problemSolving: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label small">Communication (0-20)</label>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        className="form-control form-control-sm"
                        value={ratings.communication}
                        onChange={(e) =>
                          setRatings({ ...ratings, communication: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label small">Practical Skills (0-15)</label>
                      <input
                        type="number"
                        min="0"
                        max="15"
                        className="form-control form-control-sm"
                        value={ratings.practicalSkills}
                        onChange={(e) =>
                          setRatings({ ...ratings, practicalSkills: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label small">Confidence (0-10)</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        className="form-control form-control-sm"
                        value={ratings.confidenceApproach}
                        onChange={(e) =>
                          setRatings({ ...ratings, confidenceApproach: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-2">
                    <label className="form-label small">Recommendation</label>
                    <select
                      className="form-select form-select-sm"
                      value={recommendation}
                      onChange={(e) => setRecommendation(e.target.value)}
                    >
                      <option value="Strong Hire">Strong Hire</option>
                      <option value="Hire">Hire</option>
                      <option value="Next Round">Next Round</option>
                      <option value="On Hold">On Hold</option>
                      <option value="No Hire">No Hire</option>
                    </select>
                  </div>

                  <div className="mb-2">
                    <label className="form-label small">Final Hiring Decision (Optional)</label>
                    <select
                      className="form-select form-select-sm"
                      value={finalDecision}
                      onChange={(e) => setFinalDecision(e.target.value)}
                    >
                      <option value="">Keep in Pipeline (No Final Decision Yet)</option>
                      <option value="Selected">Select Candidate (Final Hire)</option>
                      <option value="Rejected">Reject Candidate</option>
                    </select>
                  </div>

                  <div className="mb-2">
                    <label className="form-label small">Interview Remarks *</label>
                    <textarea
                      rows="3"
                      className="form-control form-control-sm"
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      required
                      placeholder="Summarize candidate strengths, areas to improve, and final feedback..."
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setFeedbackTarget(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Submit Evaluation
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
