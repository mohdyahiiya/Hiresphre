export default function Footer() {
  return (
    <footer className="hs-footer py-3 mt-auto">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center small">
        <span className="d-flex align-items-center gap-2">
          <i className="bi bi-briefcase-fill text-primary" />
          <span>HireSphere ATS &mdash; Full-Stack Recruitment &amp; Applicant Tracking Platform</span>
        </span>
        <span className="text-secondary mt-1 mt-md-0">
          Built with MongoDB, Express, React, Redux Toolkit &amp; Bootstrap
        </span>
      </div>
    </footer>
  );
}
