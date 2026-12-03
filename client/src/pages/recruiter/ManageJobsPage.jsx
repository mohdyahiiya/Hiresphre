import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMyJobs,
  createJob,
  updateJob,
  toggleJobStatus,
  deleteJob,
} from '../../store/slices/jobSlice';
import { fetchMyCompany } from '../../store/slices/companySlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmModal from '../../components/common/ConfirmModal';
import { formatDate } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

const EMPTY_JOB = {
  title: '',
  description: '',
  responsibilities: '',
  qualifications: '',
  jobType: 'Full-Time',
  experienceLevel: 'Fresher',
  salaryMin: '',
  salaryMax: '',
  salaryRange: '',
  requiredSkills: '',
  location: '',
  deadline: '',
  vacancyCount: 1,
};

export default function ManageJobsPage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { myJobs, loading } = useSelector((state) => state.jobs);
  const { myCompany } = useSelector((state) => state.companies);

  const [showModal, setShowModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchMyCompany());
    dispatch(fetchMyJobs());
  }, [dispatch]);

  const openCreateModal = () => {
    setEditingJobId(null);
    setForm(EMPTY_JOB);
    setShowModal(true);
  };

  const openEditModal = (job) => {
    setEditingJobId(job._id);
    setForm({
      title: job.title || '',
      description: job.description || '',
      responsibilities: job.responsibilities || '',
      qualifications: job.qualifications || '',
      jobType: job.jobType || 'Full-Time',
      experienceLevel: job.experienceLevel || 'Fresher',
      salaryMin: job.salaryMin || '',
      salaryMax: job.salaryMax || '',
      salaryRange: job.salaryRange || '',
      requiredSkills: (job.requiredSkills || []).join(', '),
      location: job.location || '',
      deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
      vacancyCount: job.vacancyCount || 1,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      salaryMin: Number(form.salaryMin) || 0,
      salaryMax: Number(form.salaryMax) || 0,
      vacancyCount: Math.max(1, Number(form.vacancyCount) || 1),
      requiredSkills: form.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editingJobId) {
        await dispatch(updateJob({ id: editingJobId, data: payload })).unwrap();
        showToast('Job updated successfully!', 'success');
      } else {
        await dispatch(createJob(payload)).unwrap();
        showToast('Job posted successfully!', 'success');
      }
      setShowModal(false);
    } catch (err) {
      showToast(err, 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    try {
      await dispatch(toggleJobStatus({ id: job._id, status: nextStatus })).unwrap();
      showToast(`Job marked as ${nextStatus}.`, 'info');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteJob(deleteTarget._id)).unwrap();
      showToast('Job deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  if (loading && myJobs.length === 0) return <LoadingSpinner text="Loading your jobs..." />;

  const canPost = myCompany && myCompany.verificationStatus === 'approved';

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">Manage Job Postings</h3>
          <p className="text-muted small mb-0">Create, edit, close, or review job listings</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateModal}
          disabled={!canPost}
          title={!canPost ? 'Approved company profile required' : ''}
        >
          + Post New Job
        </button>
      </div>

      {!canPost && (
        <div className="alert alert-warning">
          You need an <strong>Admin-approved company profile</strong> before posting new jobs.
        </div>
      )}

      {myJobs.length === 0 ? (
        <div className="card hs-card p-5 text-center text-muted">
          <i className="bi bi-briefcase fs-1 mb-2" />
          <h6>No jobs posted yet</h6>
        </div>
      ) : (
        <div className="table-responsive bg-white border rounded">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Title</th>
                <th>Type / Location</th>
                <th>Deadline</th>
                <th>Applicants</th>
                <th>Status</th>
                <th>Moderation</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {myJobs.map((job) => (
                <tr key={job._id}>
                  <td>
                    <div className="fw-semibold">{job.title}</div>
                    <div className="small text-muted">{job.experienceLevel}</div>
                  </td>
                  <td className="small">
                    {job.jobType}
                    <div className="text-muted">{job.location}</div>
                  </td>
                  <td className="small">{formatDate(job.deadline)}</td>
                  <td>
                    <Link
                      to={`/recruiter/jobs/${job._id}/applicants`}
                      className="btn btn-sm btn-outline-primary"
                    >
                      {job.applicantCount || 0} Applicants
                    </Link>
                  </td>
                  <td>
                    <StatusBadge status={job.status} />
                  </td>
                  <td>
                    <StatusBadge status={job.moderationStatus} />
                  </td>
                  <td className="text-end">
                    <div className="btn-group btn-group-sm">
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => openEditModal(job)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-warning"
                        onClick={() => handleToggleStatus(job)}
                      >
                        {job.status === 'open' ? 'Close' : 'Reopen'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => setDeleteTarget(job)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Job Modal */}
      {showModal && (
        <div
          className="modal d-block hs-modal-backdrop"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
            <form className="modal-content border-0 shadow-lg" onSubmit={handleSubmit}>
              <div className="modal-header bg-light border-bottom px-4 py-3">
                <div>
                  <h5 className="modal-title fw-bold mb-0">
                    <i className={`bi ${editingJobId ? 'bi-pencil-square' : 'bi-plus-circle'} text-primary me-2`} />
                    {editingJobId ? 'Edit Job Posting' : 'Post New Job'}
                  </h5>
                  <small className="text-muted">
                    Fill in the role details below and click Publish Job to make it live.
                  </small>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body p-4">
                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label fw-semibold small">Job Title *</label>
                    <input
                      className="form-control"
                      placeholder="e.g., Full-Stack MERN Developer"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Vacancies *</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      value={form.vacancyCount}
                      onChange={(e) => setForm({ ...form, vacancyCount: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Job Type *</label>
                    <select
                      className="form-select"
                      value={form.jobType}
                      onChange={(e) => setForm({ ...form, jobType: e.target.value })}
                    >
                      <option value="Full-Time">Full-Time</option>
                      <option value="Part-Time">Part-Time</option>
                      <option value="Internship">Internship</option>
                      <option value="Contract">Contract</option>
                      <option value="Remote">Remote</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Experience Level *</label>
                    <select
                      className="form-select"
                      value={form.experienceLevel}
                      onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                    >
                      <option value="Fresher">Fresher</option>
                      <option value="0-1 Years">0-1 Years</option>
                      <option value="1-3 Years">1-3 Years</option>
                      <option value="3-5 Years">3-5 Years</option>
                      <option value="5+ Years">5+ Years</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Deadline *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={form.deadline}
                      onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Location *</label>
                    <input
                      className="form-control"
                      placeholder="e.g., Bengaluru / Remote"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Min Salary (Numeric)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      placeholder="e.g., 400000"
                      value={form.salaryMin}
                      onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Max Salary (Numeric)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      placeholder="e.g., 650000"
                      value={form.salaryMax}
                      onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Salary Display Label</label>
                    <input
                      className="form-control"
                      placeholder="e.g., 4 - 6 LPA"
                      value={form.salaryRange}
                      onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Required Skills (comma separated)</label>
                    <input
                      className="form-control"
                      placeholder="React, Node.js, MongoDB"
                      value={form.requiredSkills}
                      onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold small">Description *</label>
                    <textarea
                      rows="3"
                      className="form-control"
                      placeholder="Describe the role, team, and expectations..."
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Responsibilities</label>
                    <textarea
                      rows="2"
                      className="form-control"
                      placeholder="Key day-to-day responsibilities..."
                      value={form.responsibilities}
                      onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Qualifications</label>
                    <textarea
                      rows="2"
                      className="form-control"
                      placeholder="Required degree, skills, or certifications..."
                      value={form.qualifications}
                      onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer bg-light border-top px-4 py-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary px-4 fw-semibold" disabled={saving}>
                  <i className={`bi ${editingJobId ? 'bi-check2-circle' : 'bi-send-fill'} me-2`} />
                  {saving ? 'Saving...' : editingJobId ? 'Update Job' : 'Publish Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Job"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete Job"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
