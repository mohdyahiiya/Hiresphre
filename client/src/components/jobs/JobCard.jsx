import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatters';
import { getFileUrl } from '../../services/api';

const JobCard = React.memo(function JobCard({ job, isCandidate, onToggleSave }) {
  const company = job.companyId || {};

  return (
    <div className="card hs-card hs-card-hover h-100">
      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div className="d-flex align-items-center gap-2">
            {company.logo ? (
              <img src={getFileUrl(company.logo)} alt={company.name} className="hs-logo-sm" />
            ) : (
              <div className="hs-logo-sm d-flex align-items-center justify-content-center fw-bold text-primary">
                {(company.name || 'C')[0]}
              </div>
            )}
            <div>
              <h6 className="mb-0 fw-bold">
                <Link to={`/jobs/${job._id}`} className="text-decoration-none text-dark">
                  {job.title}
                </Link>
              </h6>
              <div className="small text-muted">{company.name || 'Company'}</div>
            </div>
          </div>

          {isCandidate && (
            <button
              type="button"
              className={`btn btn-sm ${job.isSaved ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => onToggleSave(job._id)}
              title={job.isSaved ? 'Remove from wishlist' : 'Save job'}
            >
              <i className={`bi ${job.isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'}`} />
            </button>
          )}
        </div>

        <div className="d-flex flex-wrap gap-2 mb-2 small text-muted">
          <span className="badge bg-light text-secondary border fw-normal">
            <i className="bi bi-geo-alt me-1 text-primary" />
            {job.location}
          </span>
          <span className="badge bg-light text-secondary border fw-normal">
            <i className="bi bi-briefcase me-1 text-primary" />
            {job.jobType}
          </span>
          <span className="badge bg-light text-secondary border fw-normal">
            <i className="bi bi-award me-1 text-primary" />
            {job.experienceLevel}
          </span>
        </div>

        <div className="small fw-semibold text-success mb-2">
          <i className="bi bi-cash-stack me-1" />
          {job.salaryRange || 'Competitive'}
        </div>

        <div className="d-flex flex-wrap gap-1 mb-3">
          {(job.requiredSkills || []).slice(0, 4).map((skill) => (
            <span key={skill} className="badge bg-primary-subtle text-primary border border-primary-subtle">
              {skill}
            </span>
          ))}
          {job.requiredSkills?.length > 4 && (
            <span className="badge bg-light text-muted border">+{job.requiredSkills.length - 4}</span>
          )}
        </div>

        {job.skillMatch?.hasRequiredSkills && (
          <div className="small mb-2 text-primary fw-semibold">
            <i className="bi bi-stars me-1" />
            {job.skillMatch.matchPercentage}% Skill Match
          </div>
        )}

        <div className="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
          <span className="small text-muted">Deadline: {formatDate(job.deadline)}</span>
          <div className="d-flex align-items-center gap-2">
            {job.hasApplied && (
              <span className="badge bg-info text-dark">{job.applicationStatus || 'Applied'}</span>
            )}
            <Link to={`/jobs/${job._id}`} className="btn btn-sm btn-outline-primary">
              View Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
});

export default JobCard;
