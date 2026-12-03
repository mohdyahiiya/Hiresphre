import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchJobApplications,
  updateApplicationStatus,
  updateRecruiterNotes,
} from '../../store/slices/applicationSlice';
import { scheduleInterview } from '../../store/slices/interviewSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import SkillMatchBox from '../../components/jobs/SkillMatchBox';
import ReportModal from '../../components/common/ReportModal';
import { formatDate } from '../../utils/formatters';
import { getFileUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const STATUS_OPTIONS = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

export default function JobApplicantsPage() {
  const { jobId } = useParams();
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { selectedJob, jobApplications, loading } = useSelector((state) => state.applications);

  const [statusFilter, setStatusFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [minExpFilter, setMinExpFilter] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Schedule Interview modal state
  const [interviewApp, setInterviewApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    round: 1,
    roundTitle: 'Technical Round',
    date: '',
    time: '11:00',
    interviewType: 'Online',
    meetingLink: '',
    location: '',
    interviewerName: '',
    notes: '',
  });
  const [reportTarget, setReportTarget] = useState(null);

  const loadApplications = () => {
    dispatch(
      fetchJobApplications({
        jobId,
        params: {
          status: statusFilter,
          skill: skillFilter,
          minExperience: minExpFilter,
        },
      })
    );
  };

  useEffect(() => {
    loadApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, statusFilter]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await dispatch(updateApplicationStatus({ id: appId, status: newStatus })).unwrap();
      showToast(`Status updated to ${newStatus}`, 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const handleSaveNotes = async (appId) => {
    try {
      await dispatch(updateRecruiterNotes({ id: appId, recruiterNotes: noteDraft })).unwrap();
      showToast('Internal notes saved.', 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(
        scheduleInterview({
          applicationId: interviewApp._id,
          ...interviewForm,
        })
      ).unwrap();
      showToast('Interview scheduled and candidate notified!', 'success');
      setInterviewApp(null);
      loadApplications();
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  return (
    <div>
      <div className="mb-3">
        <Link to="/recruiter/jobs" className="small text-decoration-none">
          <i className="bi bi-arrow-left me-1" />
          Back to Manage Jobs
        </Link>
      </div>

      <h3 className="fw-bold mb-1">Applicants: {selectedJob?.title || 'Job'}</h3>
      <p className="text-muted small mb-4">
        Filter candidates, review resumes, shortlist, add notes, and schedule interviews
      </p>

      {/* Filters */}
      <div className="card hs-card p-3 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small">Application Status</label>
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small">Skill Keyword</label>
            <input
              className="form-control form-control-sm"
              placeholder="e.g., React, Node.js"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small">Min Experience (Years)</label>
            <input
              type="number"
              min="0"
              className="form-control form-control-sm"
              value={minExpFilter}
              onChange={(e) => setMinExpFilter(e.target.value)}
            />
          </div>
          <div className="col-md-2 d-grid">
            <button type="button" className="btn btn-primary btn-sm" onClick={loadApplications}>
              Apply Filter
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading applicants..." />
      ) : jobApplications.length === 0 ? (
        <div className="card hs-card p-5 text-center text-muted">
          <i className="bi bi-people fs-1 mb-2" />
          <h6>No applications match the selected filters</h6>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {jobApplications.map((app) => {
            const candidate = app.candidateId || {};
            const profile = app.candidateProfile || {};
            return (
              <div key={app._id} className="card hs-card p-3">
                <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h5 className="fw-bold mb-0">{candidate.name}</h5>
                      <StatusBadge status={app.status} />
                      {app.skillMatch?.hasRequiredSkills && (
                        <span className="badge bg-info text-dark">
                          {app.skillMatch.matchPercentage}% Skill Match
                        </span>
                      )}
                    </div>
                    <div className="small text-muted">
                      {candidate.email} &bull; {profile.location || 'Location N/A'} &bull;{' '}
                      {profile.totalExperienceYears || 0} yrs exp &bull; Applied{' '}
                      {formatDate(app.appliedAt)}
                    </div>
                    {profile.skills?.length > 0 && (
                      <div className="d-flex flex-wrap gap-1 mt-2">
                        {profile.skills.slice(0, 6).map((s) => (
                          <span key={s} className="badge bg-light text-dark border">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <a
                      href={getFileUrl(app.resumeUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-danger btn-sm"
                    >
                      <i className="bi bi-file-earmark-pdf me-1" />
                      Resume
                    </a>

                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => {
                        setSelectedApp(app);
                        setNoteDraft(app.recruiterNotes || '');
                      }}
                    >
                      Profile &amp; Notes
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-success btn-sm"
                      onClick={() => {
                        setInterviewApp(app);
                        setInterviewForm((prev) => ({
                          ...prev,
                          round: (app.interviews?.length || 0) + 1,
                        }));
                      }}
                    >
                      Schedule Interview
                    </button>

                    <select
                      className="form-select form-select-sm"
                      style={{ width: 'auto' }}
                      value={app.status}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() =>
                        setReportTarget({ id: candidate._id, name: candidate.name })
                      }
                      title="Report User"
                    >
                      <i className="bi bi-flag" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Candidate Profile & Notes Modal */}
      {selectedApp && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15,23,42,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Candidate Profile: {selectedApp.candidateId?.name}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedApp(null)}
                />
              </div>
              <div className="modal-body">
                {selectedApp.skillMatch && (
                  <div className="mb-3">
                    <SkillMatchBox skillMatch={selectedApp.skillMatch} />
                  </div>
                )}

                {selectedApp.coverNote && (
                  <div className="mb-3">
                    <h6 className="fw-bold">Cover Note</h6>
                    <p className="small bg-light p-2 rounded mb-0">{selectedApp.coverNote}</p>
                  </div>
                )}

                <div className="row g-3 small mb-3">
                  <div className="col-md-6">
                    <strong>Headline:</strong> {selectedApp.candidateProfile?.headline || '—'}
                  </div>
                  <div className="col-md-6">
                    <strong>Phone:</strong> {selectedApp.candidateProfile?.phone || '—'}
                  </div>
                  <div className="col-12">
                    <strong>Education:</strong>{' '}
                    {selectedApp.candidateProfile?.education?.length
                      ? selectedApp.candidateProfile.education
                          .map((e) => `${e.degree} - ${e.institution} (${e.endYear || ''})`)
                          .join(' | ')
                      : '—'}
                  </div>
                  <div className="col-12">
                    <strong>Projects:</strong>{' '}
                    {selectedApp.candidateProfile?.projects?.length
                      ? selectedApp.candidateProfile.projects.map((p) => p.title).join(', ')
                      : '—'}
                  </div>
                </div>

                {selectedApp.feedbacks?.length > 0 && (
                  <div className="mb-3">
                    <h6 className="fw-bold">Interview Evaluation History</h6>
                    {selectedApp.feedbacks.map((fb) => (
                      <div key={fb._id} className="border rounded p-2 mb-2 bg-light small">
                        <strong>Round {fb.round}</strong> &bull; Total: {fb.totalScore}/100 &bull;{' '}
                        <span className="badge bg-primary">{fb.recommendation}</span>
                        <div className="text-muted mt-1">{fb.comments}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mb-2">
                  <label className="form-label fw-bold">Internal Recruiter Notes</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Private notes visible only to recruiters..."
                  />
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleSaveNotes(selectedApp._id)}
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {interviewApp && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15,23,42,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleScheduleSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">
                    Schedule Interview &mdash; {interviewApp.candidateId?.name}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setInterviewApp(null)}
                  />
                </div>
                <div className="modal-body">
                  <div className="row g-2">
                    <div className="col-4">
                      <label className="form-label">Round #</label>
                      <input
                        type="number"
                        min="1"
                        className="form-control"
                        value={interviewForm.round}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, round: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-8">
                      <label className="form-label">Round Title</label>
                      <input
                        className="form-control"
                        value={interviewForm.roundTitle}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, roundTitle: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={interviewForm.date}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, date: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Time *</label>
                      <input
                        type="time"
                        className="form-control"
                        value={interviewForm.time}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, time: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Interview Mode *</label>
                      <select
                        className="form-select"
                        value={interviewForm.interviewType}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, interviewType: e.target.value })
                        }
                      >
                        <option value="Online">Online</option>
                        <option value="In-Person">In-Person</option>
                        <option value="Phone">Phone</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label">Interviewer Name</label>
                      <input
                        className="form-control"
                        placeholder="Defaults to your name"
                        value={interviewForm.interviewerName}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, interviewerName: e.target.value })
                        }
                      />
                    </div>
                    {interviewForm.interviewType === 'Online' ? (
                      <div className="col-12">
                        <label className="form-label">Meeting Link *</label>
                        <input
                          type="url"
                          className="form-control"
                          placeholder="https://meet.google.com/..."
                          value={interviewForm.meetingLink}
                          onChange={(e) =>
                            setInterviewForm({ ...interviewForm, meetingLink: e.target.value })
                          }
                          required
                        />
                      </div>
                    ) : interviewForm.interviewType === 'In-Person' ? (
                      <div className="col-12">
                        <label className="form-label">Office Location *</label>
                        <input
                          className="form-control"
                          value={interviewForm.location}
                          onChange={(e) =>
                            setInterviewForm({ ...interviewForm, location: e.target.value })
                          }
                          required
                        />
                      </div>
                    ) : null}
                    <div className="col-12">
                      <label className="form-label">Notes for Candidate</label>
                      <textarea
                        rows="2"
                        className="form-control"
                        value={interviewForm.notes}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, notes: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setInterviewApp(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Schedule Interview
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ReportModal
        show={Boolean(reportTarget)}
        targetType="user"
        targetId={reportTarget?.id}
        targetLabel={reportTarget?.name || ''}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}
