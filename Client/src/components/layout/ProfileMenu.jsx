import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../../context/ThemeContext'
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

function SunIcon({ className = 'h-4 w-4 shrink-0' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  )
}

function MoonIcon({ className = 'h-4 w-4 shrink-0' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

function ProfileMenu({ user, fallbackName = '', onLogout, showSummary = false, avatarClassName = '' }) {
  const [open, setOpen] = useState(false)
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const containerRef = useRef(null)
  const { theme, setTheme } = useTheme()

  const displayName = getUserDisplayName(user, fallbackName)
  const avatarInitial = getAvatarInitial(displayName)
  const roleLabel = formatRole(user?.role)
  const dropdownName = displayName || user?.email || roleLabel

  useEffect(() => {
    if (!open) return undefined

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
        setAppearanceOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setAppearanceOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handleToggleMenu = () => {
    setOpen((prev) => {
      const next = !prev
      if (!next) setAppearanceOpen(false)
      return next
    })
  }

  const handleSelectTheme = (nextTheme) => {
    setTheme(nextTheme)
  }

  const handleResetPasswordClick = () => {
    setOpen(false)
    setAppearanceOpen(false)
    setResetModalOpen(true)
  }

  const handleLogoutClick = () => {
    setOpen(false)
    setAppearanceOpen(false)
    onLogout?.()
  }

  return (
    <div ref={containerRef} className="relative flex items-center gap-3">
      <button
        type="button"
        onClick={handleToggleMenu}
        aria-label="Open profile menu"
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-600 transition hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${avatarClassName}`}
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
          className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white py-2 shadow-lg"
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
              aria-expanded={appearanceOpen}
              onClick={() => setAppearanceOpen((prev) => !prev)}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:bg-slate-100 focus:outline-none"
            >
              <span className="flex items-center gap-2.5">
                {theme === 'dark' ? <MoonIcon /> : <SunIcon />}
                <span>Appearance</span>
              </span>

              <span className="flex items-center gap-1 text-xs text-slate-500">
                <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`h-3.5 w-3.5 transition-transform ${appearanceOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </span>
            </button>

            {appearanceOpen && (
              <div
                role="radiogroup"
                aria-label="Select theme appearance"
                className="mx-2 my-1 space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-1.5"
              >
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={theme === 'light'}
                  onClick={() => handleSelectTheme('light')}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition ${
                    theme === 'light'
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <SunIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Light</span>
                  </span>
                  {theme === 'light' && (
                    <span aria-hidden="true">✓</span>
                  )}
                </button>

                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={theme === 'dark'}
                  onClick={() => handleSelectTheme('dark')}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition ${
                    theme === 'dark'
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <MoonIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Dark</span>
                  </span>
                  {theme === 'dark' && (
                    <span aria-hidden="true">✓</span>
                  )}
                </button>
              </div>
            )}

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
