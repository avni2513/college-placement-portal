import './Sidebar.css'

function RailIcon({ name }) {
  if (name === 'dashboard') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </svg>
    )
  }
  if (name === 'profile') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    )
  }
  if (name === 'jobs') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    )
  }
  if (name === 'assessments') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    )
  }
  if (name === 'interviews') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    )
  }
  if (name === 'events') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    )
  }
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  )
}

const primaryItems = [
  { name: 'Dashboard', icon: 'dashboard', page: 'dashboard' },
  { name: 'My Profile', icon: 'profile', page: 'profile' },
]

const placementItems = [
  { name: 'Job Profiles', icon: 'jobs' },
  { name: 'Assessments', icon: 'assessments' },
  { name: 'Interviews', icon: 'interviews' },
]

const engagementItems = [
  { name: 'Events', icon: 'events' },
  { name: 'Competitions', icon: 'help' },
]

function Sidebar({ currentPage, onNavigate, mobileOpen = false, onCloseMobile }) {
  const handleSelect = (page) => {
    if (!page) return
    onNavigate?.(page)
    onCloseMobile?.()
  }

  return (
    <div className={`sidebar-shell ${mobileOpen ? 'mobile-open' : ''}`}>
      {/* Narrow icon rail */}
      <div className="sidebar-icon-rail">
        <div className="rail-logo" title="College Placement Portal">
          <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
          </svg>
        </div>

        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className={`rail-icon ${currentPage === 'dashboard' ? 'active' : ''}`}
          title="Dashboard"
          aria-label="Dashboard"
        >
          <RailIcon name="dashboard" />
        </button>

        <button
          type="button"
          onClick={() => handleSelect('profile')}
          className={`rail-icon ${currentPage === 'profile' ? 'active' : ''}`}
          title="My Profile"
          aria-label="My Profile"
        >
          <RailIcon name="profile" />
        </button>

        <button
          type="button"
          disabled
          className="rail-icon"
          title="Notices"
          aria-label="Notices"
        >
          <RailIcon name="events" />
        </button>

        <div className="rail-spacer" />

        <div className="rail-icon" title="Help">
          <RailIcon name="help" />
        </div>
      </div>

      {/* Main navigation sidebar */}
      <aside className="sidebar">
        <div className="sidebar-heading">
          <span>Student Portal</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>

        <div className="sidebar-navigation">
          <p className="nav-heading">OVERVIEW</p>
          <nav>
            {primaryItems.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => handleSelect(item.page)}
                className={`nav-link ${currentPage === item.page ? 'active' : ''}`}
              >
                <RailIcon name={item.icon} />
                <span>{item.name}</span>
              </button>
            ))}
          </nav>

          <p className="nav-heading group-heading">PLACEMENTS</p>
          <nav>
            {placementItems.map((item) => (
              <button
                key={item.name}
                type="button"
                disabled
                className="nav-link nav-link-muted"
              >
                <RailIcon name={item.icon} />
                <span>{item.name}</span>
              </button>
            ))}
          </nav>

          <p className="nav-heading group-heading">ENGAGEMENT</p>
          <nav>
            {engagementItems.map((item) => (
              <button
                key={item.name}
                type="button"
                disabled
                className="nav-link nav-link-muted"
              >
                <RailIcon name={item.icon} />
                <span>{item.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </aside>
    </div>
  )
}

export default Sidebar
