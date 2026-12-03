import { NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const MENU_BY_ROLE = {
  candidate: [
    { to: '/candidate', label: 'Overview', icon: 'bi-speedometer2', end: true },
    { to: '/jobs', label: 'Browse Jobs', icon: 'bi-search' },
    { to: '/candidate/saved', label: 'Saved Jobs', icon: 'bi-bookmark-heart' },
    { to: '/candidate/applications', label: 'My Applications', icon: 'bi-file-earmark-check' },
    { to: '/candidate/interviews', label: 'Interviews', icon: 'bi-calendar-event' },
    { to: '/candidate/profile', label: 'Profile & Resume', icon: 'bi-person-badge' },
    { to: '/notifications', label: 'Notifications', icon: 'bi-bell' },
    { to: '/account-settings', label: 'Account Settings', icon: 'bi-gear' },
  ],
  recruiter: [
    { to: '/recruiter', label: 'Overview & Analytics', icon: 'bi-bar-chart-line', end: true },
    { to: '/recruiter/company', label: 'Company Profile', icon: 'bi-building' },
    { to: '/recruiter/jobs', label: 'Manage Jobs', icon: 'bi-briefcase' },
    { to: '/recruiter/interviews', label: 'Interviews & Feedback', icon: 'bi-calendar2-week' },
    { to: '/notifications', label: 'Notifications', icon: 'bi-bell' },
    { to: '/account-settings', label: 'Account Settings', icon: 'bi-gear' },
  ],
  admin: [
    { to: '/admin', label: 'Platform Analytics', icon: 'bi-graph-up', end: true },
    { to: '/admin/users', label: 'Manage Users', icon: 'bi-people' },
    { to: '/admin/companies', label: 'Verify Companies', icon: 'bi-building-check' },
    { to: '/admin/jobs', label: 'Moderate Jobs', icon: 'bi-shield-check' },
    { to: '/admin/reports', label: 'Reports & Activity Logs', icon: 'bi-flag' },
    { to: '/notifications', label: 'Notifications', icon: 'bi-bell' },
    { to: '/account-settings', label: 'Account Settings', icon: 'bi-gear' },
  ],
};

export default function DashboardLayout() {
  const { user } = useSelector((state) => state.auth);
  const links = MENU_BY_ROLE[user?.role] || [];

  return (
    <div className="container-fluid">
      <div className="row">
        <aside className="col-lg-3 col-xl-2 hs-sidebar py-3 px-3">
          <div className="hs-sidebar-profile p-3 mb-3">
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle text-uppercase" style={{ fontSize: '0.68rem' }}>
                {user?.role} Portal
              </span>
            </div>
            <div className="fw-bold text-dark text-truncate">{user?.name}</div>
            <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
              {user?.email}
            </div>
          </div>
          <nav className="nav flex-row flex-lg-column flex-nowrap overflow-auto gap-1 pb-2 pb-lg-0">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `nav-link d-flex align-items-center gap-2 text-nowrap ${isActive ? 'active' : ''}`
                }
              >
                <i className={`bi ${item.icon}`} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="col-lg-9 col-xl-10 p-3 p-lg-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
