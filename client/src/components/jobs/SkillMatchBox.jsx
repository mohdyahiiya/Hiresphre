export default function SkillMatchBox({ skillMatch }) {
  if (!skillMatch || !skillMatch.hasRequiredSkills) return null;

  const { matchPercentage, matchedSkills, missingSkills } = skillMatch;
  const barColor =
    matchPercentage >= 70 ? 'bg-success' : matchPercentage >= 40 ? 'bg-warning' : 'bg-secondary';

  return (
    <div className="border rounded p-3 bg-light">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="fw-semibold small">
          <i className="bi bi-stars text-primary me-1" />
          Profile Skill Match
        </span>
        <span className="badge bg-primary">{matchPercentage}% Match</span>
      </div>

      <div className="progress mb-2" style={{ height: '8px' }}>
        <div className={`progress-bar ${barColor}`} style={{ width: `${matchPercentage}%` }} />
      </div>

      <div className="d-flex flex-wrap gap-1 mb-1">
        {matchedSkills.map((skill) => (
          <span key={skill} className="badge bg-success-subtle text-success border border-success-subtle">
            <i className="bi bi-check2 me-1" />
            {skill}
          </span>
        ))}
        {missingSkills.map((skill) => (
          <span key={skill} className="badge bg-secondary-subtle text-secondary border">
            {skill}
          </span>
        ))}
      </div>
      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
        Transparent skill comparison only &mdash; not an automated hiring decision.
      </div>
    </div>
  );
}
