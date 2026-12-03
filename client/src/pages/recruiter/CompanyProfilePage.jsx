import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyCompany, createCompany, updateCompany } from '../../store/slices/companySlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { getFileUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function CompanyProfilePage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { myCompany, loading } = useSelector((state) => state.companies);

  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchMyCompany());
  }, [dispatch]);

  useEffect(() => {
    if (myCompany) {
      setName(myCompany.name || '');
      setIndustry(myCompany.industry || '');
      setLocation(myCompany.location || '');
      setWebsite(myCompany.website || '');
      setDescription(myCompany.description || '');
    }
  }, [myCompany]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name);
    formData.append('industry', industry);
    formData.append('location', location);
    formData.append('website', website);
    formData.append('description', description);
    if (logoFile) formData.append('logo', logoFile);

    setSaving(true);
    try {
      if (myCompany) {
        await dispatch(updateCompany({ id: myCompany._id, formData })).unwrap();
        showToast('Company profile updated!', 'success');
      } else {
        await dispatch(createCompany(formData)).unwrap();
        showToast('Company registered and submitted for verification!', 'success');
      }
      setLogoFile(null);
    } catch (err) {
      showToast(err, 'danger');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !myCompany) return <LoadingSpinner text="Loading company profile..." />;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">Company Profile</h3>
          <p className="text-muted small mb-0">
            Maintain your organization profile visible to candidates
          </p>
        </div>
        {myCompany && (
          <div>
            Verification Status: <StatusBadge status={myCompany.verificationStatus} />
          </div>
        )}
      </div>

      <div className="card hs-card p-4">
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Company Name *</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Industry *</label>
              <input
                type="text"
                className="form-control"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g., Information Technology, FinTech"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Headquarters / Location *</label>
              <input
                type="text"
                className="form-control"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Website</label>
              <input
                type="url"
                className="form-control"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://example.com"
              />
            </div>
            <div className="col-12">
              <label className="form-label">Company Description *</label>
              <textarea
                className="form-control"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Company Logo (Optional)</label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="form-control"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
              />
            </div>
            {myCompany?.logo && (
              <div className="col-md-6 d-flex align-items-end">
                <img
                  src={getFileUrl(myCompany.logo)}
                  alt={myCompany.name}
                  className="hs-logo-sm"
                />
              </div>
            )}
          </div>

          <div className="mt-4">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving
                ? 'Saving...'
                : myCompany
                ? 'Update Company Profile'
                : 'Register Company'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
