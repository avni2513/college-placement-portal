import { useState } from 'react'
import HelpWidget from '../components/common/HelpWidget'
import '../components/layout/DashboardLayout.css'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import StudentDashboard from '../features/dashboard/student/StudentDashboard'
import StudentProfile from '../features/profile/pages/StudentProfile'

const PAGE_METADATA = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Track your placement journey and explore new career opportunities.',
  },
  profile: {
    title: 'My Profile',
    subtitle: 'Manage your personal, academic, and career profile details.',
  },
}

function StudentLayout({ user, onLogout }) {
  const [currentPage, setCurrentPage] = useState('profile')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const isStudent = !user?.role || user.role === 'STUDENT'

  if (!isStudent) {
    return (
      <div className="min-h-screen bg-[var(--page-bg)]">
        <Topbar
          title={user.role === 'FPC' ? 'Faculty Placement Coordinator' : 'Admin Portal'}
          subtitle={`Signed in as ${user.email}`}
          user={user}
          onLogout={onLogout}
        />
        <main className="page-content">
          <div className="portal-card p-6">
            <h2 className="text-lg font-semibold text-slate-800">
              {user.role === 'FPC' ? 'Faculty Placement Coordinator Portal' : 'Admin Portal'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Signed in as {user.email}.
            </p>
          </div>
        </main>
      </div>
    )
  }

  const pageMeta = PAGE_METADATA[currentPage] || PAGE_METADATA.profile

  return (
    <div className="app-layout">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-area">
        <Topbar
          title={pageMeta.title}
          subtitle={pageMeta.subtitle}
          user={user}
          onLogout={onLogout}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />

        <main className="page-content">
          {currentPage === 'dashboard' && <StudentDashboard />}

          {currentPage === 'profile' && (
            <StudentProfile user={user} onLogout={onLogout} />
          )}
        </main>
      </div>

      <HelpWidget />
    </div>
  )
}

export default StudentLayout
