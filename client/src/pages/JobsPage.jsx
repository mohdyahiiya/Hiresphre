import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobs, toggleSaveJob } from '../store/slices/jobSlice';
import { fetchCompanies } from '../store/slices/companySlice';
import { useDebounce } from '../hooks/useDebounce';
import JobCard from '../components/jobs/JobCard';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';
import { useToast } from '../context/ToastContext';

const INITIAL_FILTERS = {
  search: '',
  location: '',
  jobType: '',
  experienceLevel: '',
  companyId: '',
  minSalary: '',
  sort: 'newest',
  page: 1,
};

export default function JobsPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 400);
  const debouncedLocation = useDebounce(filters.location, 400);

  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: jobs, meta, loading, error } = useSelector((state) => state.jobs);
  const { list: companies } = useSelector((state) => state.companies);
  const { showToast } = useToast();

  useEffect(() => {
    dispatch(fetchCompanies());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchJobs({
        search: debouncedSearch,
        location: debouncedLocation,
        jobType: filters.jobType,
        experienceLevel: filters.experienceLevel,
        companyId: filters.companyId,
        minSalary: filters.minSalary,
        sort: filters.sort,
        page: filters.page,
        limit: 9,
      })
    );
  }, [
    dispatch,
    debouncedSearch,
    debouncedLocation,
    filters.jobType,
    filters.experienceLevel,
    filters.companyId,
    filters.minSalary,
    filters.sort,
    filters.page,
  ]);

  const handleChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value, page: 1 }));
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleToggleSave = useCallback(
    async (jobId) => {
      try {
        const res = await dispatch(toggleSaveJob(jobId)).unwrap();
        showToast(res.isSaved ? 'Job saved to wishlist.' : 'Job removed from wishlist.', 'info');
      } catch (err) {
        showToast(err, 'danger');
      }
    },
    [dispatch, showToast]
  );

  return (
    <div className="container py-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
        <div>
          <h2 className="fw-bold mb-1">Browse Jobs</h2>
          <p className="text-muted mb-0 small">
            Showing {jobs.length} of {meta.total || 0} active opportunities
          </p>
        </div>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleClearFilters}>
          <i className="bi bi-x-circle me-1" />
          Clear Filters
        </button>
      </div>

      <div className="card hs-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-4">
            <input
              type="text"
              className="form-control"
              placeholder="Search job title, skills, or company..."
              value={filters.search}
              onChange={(e) => handleChange('search', e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Location..."
              value={filters.location}
              onChange={(e) => handleChange('location', e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <select
              className="form-select"
              value={filters.jobType}
              onChange={(e) => handleChange('jobType', e.target.value)}
            >
              <option value="">All Job Types</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
          <div className="col-md-2">
            <select
              className="form-select"
              value={filters.experienceLevel}
              onChange={(e) => handleChange('experienceLevel', e.target.value)}
            >
              <option value="">All Experience</option>
              <option value="Fresher">Fresher</option>
              <option value="0-1 Years">0-1 Years</option>
              <option value="1-3 Years">1-3 Years</option>
              <option value="3-5 Years">3-5 Years</option>
              <option value="5+ Years">5+ Years</option>
            </select>
          </div>
          <div className="col-md-2">
            <select
              className="form-select"
              value={filters.sort}
              onChange={(e) => handleChange('sort', e.target.value)}
            >
              <option value="newest">Recently Posted</option>
              <option value="salaryHigh">Highest Salary</option>
              <option value="deadline">Closing Soon</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <div className="col-md-4">
            <select
              className="form-select"
              value={filters.companyId}
              onChange={(e) => handleChange('companyId', e.target.value)}
            >
              <option value="">All Approved Companies</option>
              {companies.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <input
              type="number"
              className="form-control"
              placeholder="Min Annual Salary..."
              min="0"
              value={filters.minSalary}
              onChange={(e) => handleChange('minSalary', e.target.value)}
            />
          </div>
        </div>
      </div>

      <ErrorAlert message={error} />

      {loading ? (
        <LoadingSpinner text="Searching jobs..." />
      ) : jobs.length === 0 ? (
        <div className="card hs-card p-5 text-center text-muted">
          <i className="bi bi-search fs-1 mb-2" />
          <h5>No matching jobs found</h5>
          <p className="small mb-3">Try adjusting your search keywords or clearing filters.</p>
          <div>
            <button className="btn btn-primary btn-sm" onClick={handleClearFilters}>
              Reset Filters
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="row g-3">
            {jobs.map((job) => (
              <div key={job._id} className="col-md-6 col-lg-4">
                <JobCard
                  job={job}
                  isCandidate={user?.role === 'candidate'}
                  onToggleSave={handleToggleSave}
                />
              </div>
            ))}
          </div>
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={(newPage) => setFilters((prev) => ({ ...prev, page: newPage }))}
          />
        </>
      )}
    </div>
  );
}
