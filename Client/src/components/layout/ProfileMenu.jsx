import { useEffect, useRef, useState } from 'react'
import ResetPasswordModal from './ResetPasswordModal'

const ROLE_LABELS = {
  STUDENT: 'Student',
  FPC: 'FPC',
  ADMIN: 'Admin',
}

function getUserDisplayName(user, fallbackName = '') {
  const candidates = [
    user?.student?.name,
    user?.name,
    user?.fullName,
    fallbackName,
  ]

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim()
    }
  }

  return ''
}

function getAvatarInitial(displayName) {
  return displayName ? displayName.charAt(0).toUpperCase() : 'U'
}

function formatRole(role) {
  if (!role) return 'User'
  const normalized = String(role).trim().toUpperCase()
  return ROLE_LABELS[normalized] || role
}

function ProfileMenu({ user, fallbackName = '', onLogout, showSummary = false, avatarClassName = '' }) {
  const [open, setOpen] = useState(false)
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const containerRef = useRef(null)

  const displayName = getUserDisplayName(user, fallbackName)
  const avatarInitial = getAvatarInitial(displayName)
  const roleLabel = formatRole(user?.role)
  const dropdownName = displayName || user?.email || roleLabel

  useEffect(() => {
    if (!open) return undefined

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handleResetPasswordClick = () => {
    setOpen(false)
    setResetModalOpen(true)
  }

  const handleLogoutClick = () => {
    setOpen(false)
    onLogout?.()
  }

  return (
    <div ref={containerRef} className="relative flex items-center gap-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open profile menu"
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 ${avatarClassName}`}
      >
        {avatarInitial}
      </button>

      {showSummary && (
        <div className="hidden text-left sm:block">
          <p className="text-sm font-semibold text-slate-800">{dropdownName}</p>
          <p className="text-xs text-slate-500">{roleLabel}</p>
        </div>
      )}

      {open && (
        <div
          role="menu"
          aria-label="Profile options"
          className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-2 shadow-lg"
        >
          <div className="border-b border-slate-100 px-4 py-2.5">
            <p className="truncate text-sm font-semibold text-slate-900">
              {dropdownName}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              {roleLabel}
            </p>
          </div>

          <div className="px-2 pt-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={handleResetPasswordClick}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:bg-slate-100 focus:outline-none"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <circle cx="7.5" cy="15.5" r="5.5" />
                <path d="m21 2-9.6 9.6" />
                <path d="m15.5 7.5 3 3L22 7l-3-3" />
              </svg>
              <span>Reset Password</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={handleLogoutClick}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 focus:bg-red-50 focus:outline-none"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {resetModalOpen && (
        <ResetPasswordModal onClose={() => setResetModalOpen(false)} />
      )}
    </div>
  )
}

export default ProfileMenu
