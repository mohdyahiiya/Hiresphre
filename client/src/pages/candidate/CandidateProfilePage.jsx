import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMyProfile,
  updateMyProfile,
  uploadResume,
  uploadPicture,
  parseResume,
  clearParsedPreview,
} from '../../store/slices/profileSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import { getFileUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function CandidateProfilePage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { profile, parsedPreview, loading, saving, error } = useSelector((state) => state.profile);

  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [totalExperienceYears, setTotalExperienceYears] = useState(0);
  const [skillsText, setSkillsText] = useState('');
  const [achievementsText, setAchievementsText] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [portfolio, setPortfolio] = useState('');

  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    dispatch(fetchMyProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setPhone(profile.phone || '');
      setLocation(profile.location || '');
      setHeadline(profile.headline || '');
      setBio(profile.bio || '');
      setTotalExperienceYears(profile.totalExperienceYears || 0);
      setSkillsText((profile.skills || []).join(', '));
      setAchievementsText((profile.achievements || []).join('\n'));
      setLinkedin(profile.profileLinks?.linkedin || '');
      setGithub(profile.profileLinks?.github || '');
      setPortfolio(profile.profileLinks?.portfolio || '');
      setEducation(profile.education || []);
      setExperience(profile.experience || []);
      setCertifications(profile.certifications || []);
      setProjects(profile.projects || []);
    }
  }, [profile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const skills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const achievements = achievementsText
      .split('\n')
      .map((a) => a.trim())
      .filter(Boolean);

    try {
      await dispatch(
        updateMyProfile({
          phone,
          location,
          headline,
          bio,
          totalExperienceYears: Number(totalExperienceYears) || 0,
          skills,
          achievements,
          profileLinks: { linkedin, github, portfolio },
          education: education.filter((ed) => ed.institution && ed.degree),
          experience: experience.filter((ex) => ex.company && ex.title),
          certifications: certifications.filter((c) => c.name),
          projects: projects.filter((p) => p.title),
        })
      ).unwrap();
      showToast('Profile saved successfully!', 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    try {
      await dispatch(uploadResume(formData)).unwrap();
      showToast('PDF resume uploaded successfully!', 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const handlePictureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('picture', file);
    try {
      await dispatch(uploadPicture(formData)).unwrap();
      showToast('Profile picture updated!', 'success');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const handleParseSavedResume = async () => {
    try {
      await dispatch(parseResume(null)).unwrap();
      showToast('Resume parsed! Review extracted details below before saving.', 'info');
    } catch (err) {
      showToast(err, 'danger');
    }
  };

  const applyParsedPreview = () => {
    if (!parsedPreview) return;
    if (parsedPreview.phone && !phone) setPhone(parsedPreview.phone);
    if (parsedPreview.linkedin && !linkedin) setLinkedin(parsedPreview.linkedin);
    if (parsedPreview.github && !github) setGithub(parsedPreview.github);
    if (parsedPreview.skills?.length) {
      const existing = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const merged = [...new Set([...existing, ...parsedPreview.skills])];
      setSkillsText(merged.join(', '));
    }
    dispatch(clearParsedPreview());
    showToast('Extracted fields applied to form. Click "Save Profile" to persist.', 'success');
  };

  if (loading && !profile) return <LoadingSpinner text="Loading your profile..." />;

  const completion = profile?.completionPercentage || 0;

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
        <div>
          <h3 className="fw-bold mb-1">Candidate Profile &amp; Resume</h3>
          <p className="text-muted small mb-0">
            Keep your professional profile and PDF resume up to date
          </p>
        </div>
        <div className="text-md-end" style={{ minWidth: '220px' }}>
          <div className="small fw-semibold mb-1">Profile Completion: {completion}%</div>
          <div className="progress" style={{ height: '10px' }}>
            <div className="progress-bar bg-success" style={{ width: `${completion}%` }} />
          </div>
        </div>
      </div>

      <ErrorAlert message={error} />

      {/* Picture & Resume Upload Row */}
      <div className="row g-3 mb-4">
        <div className="col-md-5">
          <div className="card hs-card p-3 h-100">
            <h6 className="fw-bold mb-3">Profile Picture</h6>
            <div className="d-flex align-items-center gap-3">
              {profile?.profilePicture ? (
                <img
                  src={getFileUrl(profile.profilePicture)}
                  alt="Profile"
                  className="rounded-circle border"
                  style={{ width: 64, height: 64, objectFit: 'cover' }}
                />
              ) : (
                <div
                  className="rounded-circle bg-light border d-flex align-items-center justify-content-center"
                  style={{ width: 64, height: 64 }}
                >
                  <i className="bi bi-person fs-3 text-muted" />
                </div>
              )}
              <div>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="form-control form-control-sm"
                  onChange={handlePictureUpload}
                />
                <div className="form-text">JPG, PNG, or WEBP (Max 2MB)</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-7">
          <div className="card hs-card p-3 h-100">
            <h6 className="fw-bold mb-2">PDF Resume Management</h6>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
              {profile?.resumeUrl ? (
                <div className="small">
                  <i className="bi bi-file-earmark-pdf text-danger me-1" />
                  <strong>{profile.resumeOriginalName || 'Resume.pdf'}</strong>{' '}
                  <a
                    href={getFileUrl(profile.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="ms-2"
                  >
                    View PDF
                  </a>
                </div>
              ) : (
                <span className="small text-muted">No resume uploaded yet.</span>
              )}

              {profile?.resumeUrl && (
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={handleParseSavedResume}
                >
                  <i className="bi bi-magic me-1" />
                  Parse Resume Skills
                </button>
              )}
            </div>
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="form-control form-control-sm"
              onChange={handleResumeUpload}
            />
            <div className="form-text">Upload or replace your PDF resume (Max 5MB)</div>
          </div>
        </div>
      </div>

      {/* Parsed Resume Review Box */}
      {parsedPreview && (
        <div className="alert alert-info mb-4">
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <h6 className="fw-bold mb-1">Resume Parser Preview (Review Before Saving)</h6>
              <div className="small">
                <div>
                  <strong>Detected Phone:</strong> {parsedPreview.phone || 'Not detected'}
                </div>
                <div>
                  <strong>Detected Skills:</strong>{' '}
                  {parsedPreview.skills?.length ? parsedPreview.skills.join(', ') : 'None'}
                </div>
                <div>
                  <strong>Links:</strong> {parsedPreview.linkedin || ''}{' '}
                  {parsedPreview.github || ''}
                </div>
              </div>
            </div>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-sm btn-primary" onClick={applyParsedPreview}>
                Apply to Form
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => dispatch(clearParsedPreview())}
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSaveProfile}>
        {/* Basic Info */}
        <div className="card hs-card p-4 mb-4">
          <h5 className="fw-bold mb-3">Personal &amp; Professional Summary</h5>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Phone</label>
              <input
                type="text"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-control"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, Country"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Total Experience (Years)</label>
              <input
                type="number"
                className="form-control"
                min="0"
                step="0.5"
                value={totalExperienceYears}
                onChange={(e) => setTotalExperienceYears(e.target.value)}
              />
            </div>
            <div className="col-12">
              <label className="form-label">Professional Headline</label>
              <input
                type="text"
                className="form-control"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g., Full-Stack MERN Developer | B.Tech CS Graduate"
              />
            </div>
            <div className="col-12">
              <label className="form-label">Bio / Summary</label>
              <textarea
                className="form-control"
                rows="3"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>
            <div className="col-12">
              <label className="form-label">Skills (comma separated)</label>
              <input
                type="text"
                className="form-control"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="React, Redux, Node.js, Express, MongoDB, Bootstrap"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">LinkedIn URL</label>
              <input
                type="url"
                className="form-control"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/..."
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">GitHub URL</label>
              <input
                type="url"
                className="form-control"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="https://github.com/..."
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Portfolio URL</label>
              <input
                type="url"
                className="form-control"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>
        </div>

        {/* Education */}
        <div className="card hs-card p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Education History</h5>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() =>
                setEducation([
                  ...education,
                  { institution: '', degree: '', fieldOfStudy: '', startYear: '', endYear: '', grade: '' },
                ])
              }
            >
              + Add Education
            </button>
          </div>
          {education.map((edu, idx) => (
            <div key={idx} className="border rounded p-3 mb-2 bg-light">
              <div className="row g-2">
                <div className="col-md-4">
                  <input
                    className="form-control form-control-sm"
                    placeholder="Institution *"
                    value={edu.institution}
                    onChange={(e) => {
                      const copy = [...education];
                      copy[idx] = { ...copy[idx], institution: e.target.value };
                      setEducation(copy);
                    }}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    className="form-control form-control-sm"
                    placeholder="Degree *"
                    value={edu.degree}
                    onChange={(e) => {
                      const copy = [...education];
                      copy[idx] = { ...copy[idx], degree: e.target.value };
                      setEducation(copy);
                    }}
                  />
                </div>
                <div className="col-md-2">
                  <input
                    className="form-control form-control-sm"
                    placeholder="End Year"
                    value={edu.endYear || ''}
                    onChange={(e) => {
                      const copy = [...education];
                      copy[idx] = { ...copy[idx], endYear: e.target.value };
                      setEducation(copy);
                    }}
                  />
                </div>
                <div className="col-md-2">
                  <input
                    className="form-control form-control-sm"
                    placeholder="Grade / CGPA"
                    value={edu.grade || ''}
                    onChange={(e) => {
                      const copy = [...education];
                      copy[idx] = { ...copy[idx], grade: e.target.value };
                      setEducation(copy);
                    }}
                  />
                </div>
                <div className="col-md-1 text-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                  >
                    <i className="bi bi-trash" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Work Experience */}
        <div className="card hs-card p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Work Experience / Internships</h5>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() =>
                setExperience([
                  ...experience,
                  { company: '', title: '', startDate: '', endDate: '', description: '' },
                ])
              }
            >
              + Add Experience
            </button>
          </div>
          {experience.map((exp, idx) => (
            <div key={idx} className="border rounded p-3 mb-2 bg-light">
              <div className="row g-2">
                <div className="col-md-4">
                  <input
                    className="form-control form-control-sm"
                    placeholder="Company *"
                    value={exp.company}
                    onChange={(e) => {
                      const copy = [...experience];
                      copy[idx] = { ...copy[idx], company: e.target.value };
                      setExperience(copy);
                    }}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    className="form-control form-control-sm"
                    placeholder="Role Title *"
                    value={exp.title}
                    onChange={(e) => {
                      const copy = [...experience];
                      copy[idx] = { ...copy[idx], title: e.target.value };
                      setExperience(copy);
                    }}
                  />
                </div>
                <div className="col-md-2">
                  <input
                    className="form-control form-control-sm"
                    placeholder="Start (e.g. Jan 2025)"
                    value={exp.startDate || ''}
                    onChange={(e) => {
                      const copy = [...experience];
                      copy[idx] = { ...copy[idx], startDate: e.target.value };
                      setExperience(copy);
                    }}
                  />
                </div>
                <div className="col-md-2">
                  <input
                    className="form-control form-control-sm"
                    placeholder="End / Present"
                    value={exp.endDate || ''}
                    onChange={(e) => {
                      const copy = [...experience];
                      copy[idx] = { ...copy[idx], endDate: e.target.value };
                      setExperience(copy);
                    }}
                  />
                </div>
                <div className="col-md-1 text-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => setExperience(experience.filter((_, i) => i !== idx))}
                  >
                    <i className="bi bi-trash" />
                  </button>
                </div>
                <div className="col-12">
                  <input
                    className="form-control form-control-sm"
                    placeholder="Brief description of work"
                    value={exp.description || ''}
                    onChange={(e) => {
                      const copy = [...experience];
                      copy[idx] = { ...copy[idx], description: e.target.value };
                      setExperience(copy);
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Projects & Certifications */}
        <div className="row g-4 mb-4">
          <div className="col-lg-6">
            <div className="card hs-card p-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Projects</h5>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={() =>
                    setProjects([...projects, { title: '', techStack: '', description: '', link: '' }])
                  }
                >
                  + Add Project
                </button>
              </div>
              {projects.map((proj, idx) => (
                <div key={idx} className="border rounded p-2 mb-2 bg-light">
                  <div className="d-flex gap-2 mb-2">
                    <input
                      className="form-control form-control-sm"
                      placeholder="Project Title *"
                      value={proj.title}
                      onChange={(e) => {
                        const copy = [...projects];
                        copy[idx] = { ...copy[idx], title: e.target.value };
                        setProjects(copy);
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => setProjects(projects.filter((_, i) => i !== idx))}
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                  <input
                    className="form-control form-control-sm mb-2"
                    placeholder="Tech Stack"
                    value={proj.techStack || ''}
                    onChange={(e) => {
                      const copy = [...projects];
                      copy[idx] = { ...copy[idx], techStack: e.target.value };
                      setProjects(copy);
                    }}
                  />
                  <input
                    className="form-control form-control-sm"
                    placeholder="Description"
                    value={proj.description || ''}
                    onChange={(e) => {
                      const copy = [...projects];
                      copy[idx] = { ...copy[idx], description: e.target.value };
                      setProjects(copy);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card hs-card p-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Certifications &amp; Achievements</h5>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={() =>
                    setCertifications([...certifications, { name: '', issuer: '', year: '' }])
                  }
                >
                  + Add Certification
                </button>
              </div>
              {certifications.map((cert, idx) => (
                <div key={idx} className="border rounded p-2 mb-2 bg-light">
                  <div className="row g-2">
                    <div className="col-5">
                      <input
                        className="form-control form-control-sm"
                        placeholder="Certificate Name *"
                        value={cert.name}
                        onChange={(e) => {
                          const copy = [...certifications];
                          copy[idx] = { ...copy[idx], name: e.target.value };
                          setCertifications(copy);
                        }}
                      />
                    </div>
                    <div className="col-4">
                      <input
                        className="form-control form-control-sm"
                        placeholder="Issuer"
                        value={cert.issuer || ''}
                        onChange={(e) => {
                          const copy = [...certifications];
                          copy[idx] = { ...copy[idx], issuer: e.target.value };
                          setCertifications(copy);
                        }}
                      />
                    </div>
                    <div className="col-2">
                      <input
                        className="form-control form-control-sm"
                        placeholder="Year"
                        value={cert.year || ''}
                        onChange={(e) => {
                          const copy = [...certifications];
                          copy[idx] = { ...copy[idx], year: e.target.value };
                          setCertifications(copy);
                        }}
                      />
                    </div>
                    <div className="col-1">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() =>
                          setCertifications(certifications.filter((_, i) => i !== idx))
                        }
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <label className="form-label mt-3">Achievements (one per line)</label>
              <textarea
                className="form-control form-control-sm"
                rows="3"
                value={achievementsText}
                onChange={(e) => setAchievementsText(e.target.value)}
                placeholder="Winner of Smart India Hackathon 2025&#10;5-Star coder on HackerRank"
              />
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
          {saving ? 'Saving Profile...' : 'Save Complete Profile'}
        </button>
      </form>
    </div>
  );
}
