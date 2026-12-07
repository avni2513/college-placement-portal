import { useCallback, useEffect, useState } from 'react'
import api from '../../../../../services/api'

const semesters = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
]

const proficiencyLevels = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
]

const languageLevels = [
  'Basic',
  'Conversational',
  'Professional',
  'Native',
]

const initialForm = {
  name: '',
  proficiency: '',
  semester: '',
}

const modalConfig = {
  skill: {
    title: 'Add New Skills',
    label: 'Select a Skillset',
    placeholder: 'Start typing for suggestions...',
    secondLabel: 'Select Proficiency',
    secondOptions: proficiencyLevels,
    apiKey: 'skills',
    entityLabel: 'Technical skill',
  },
  language: {
    title: 'Add New Language',
    label: 'Add a Language',
    placeholder: 'Enter language name',
    secondLabel: 'Select Proficiency',
    secondOptions: languageLevels,
    apiKey: 'languages',
    entityLabel: 'Language',
  },
  subject: {
    title: 'Add New Subject',
    label: 'Add a Subject',
    placeholder: 'Enter subject name',
    secondLabel: 'Associated With',
    secondOptions: semesters,
    apiKey: 'subjects',
    entityLabel: 'Subject',
  },
}

const SECTION_TYPES = ['skill', 'language', 'subject']

function normalizeSectionItem(type, record) {
  if (!record || typeof record !== 'object') {
    return null
  }

  if (type === 'skill') {
    return {
      id: record.id,
      name: record.skillName ?? record.skill_name ?? record.name ?? '',
      proficiency: record.proficiency ?? '',
      semester: '',
    }
  }

  if (type === 'language') {
    return {
      id: record.id,
      name: record.languageName ?? record.language_name ?? record.name ?? '',
      proficiency: record.proficiency ?? '',
      semester: '',
    }
  }

  return {
    id: record.id,
    name: record.subjectName ?? record.subject_name ?? record.name ?? '',
    proficiency: '',
    semester: record.semester ?? record.associatedWith ?? '',
  }
}

function buildSectionPayload(type, name, form) {
  if (type === 'skill') {
    return {
      skillName: name,
      proficiency: form.proficiency,
    }
  }

  if (type === 'language') {
    return {
      languageName: name,
      proficiency: form.proficiency,
    }
  }

  return {
    subjectName: name,
  }
}

function formatApiError(err, fallbackMessage) {
  if (Array.isArray(err?.details) && err.details.length > 0) {
    const detailMessages = err.details
      .map((item) => item?.message)
      .filter(Boolean)

    if (detailMessages.length > 0) {
      return detailMessages.join(' ')
    }
  }

  return err?.message || fallbackMessage
}

function SkillsSubjectsLanguages() {
  const [itemsByType, setItemsByType] = useState({
    skill: [],
    language: [],
    subject: [],
  })
  const [loadingByType, setLoadingByType] = useState({
    skill: true,
    language: true,
    subject: true,
  })
  const [loadErrors, setLoadErrors] = useState({
    skill: '',
    language: '',
    subject: '',
  })

  const [activeModal, setActiveModal] = useState('')
  const [editingItem, setEditingItem] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const fetchSectionItems = useCallback(async (type) => {
    const apiKey = modalConfig[type].apiKey
    const response = await api[apiKey].list()
    const records = Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response)
        ? response
        : []

    return records
      .map((record) => normalizeSectionItem(type, record))
      .filter(Boolean)
  }, [])

  useEffect(() => {
    let isMounted = true

    const loadAllSections = async () => {
      const results = await Promise.allSettled(
        SECTION_TYPES.map((type) => fetchSectionItems(type)),
      )

      if (!isMounted) return

      const nextItems = {}
      const nextErrors = {}

      SECTION_TYPES.forEach((type, index) => {
        const result = results[index]
        if (result.status === 'fulfilled') {
          nextItems[type] = result.value
          nextErrors[type] = ''
        } else {
          nextItems[type] = []
          nextErrors[type] = formatApiError(
            result.reason,
            `Failed to load ${modalConfig[type].entityLabel.toLowerCase()}s.`,
          )
        }
      })

      setItemsByType(nextItems)
      setLoadErrors(nextErrors)
      setLoadingByType({
        skill: false,
        language: false,
        subject: false,
      })
    }

    loadAllSections()

    return () => {
      isMounted = false
    }
  }, [fetchSectionItems])

  const handleRetrySection = async (type) => {
    setLoadingByType((prev) => ({ ...prev, [type]: true }))
    setLoadErrors((prev) => ({ ...prev, [type]: '' }))

    try {
      const list = await fetchSectionItems(type)
      setItemsByType((prev) => ({ ...prev, [type]: list }))
    } catch (err) {
      setLoadErrors((prev) => ({
        ...prev,
        [type]: formatApiError(
          err,
          `Failed to load ${modalConfig[type].entityLabel.toLowerCase()}s.`,
        ),
      }))
    } finally {
      setLoadingByType((prev) => ({ ...prev, [type]: false }))
    }
  }

  const openModal = (type, item = null) => {
    setActiveModal(type)
    setEditingItem(item)

    setForm(
      item
        ? {
            name: item.name,
            proficiency: item.proficiency || '',
            semester: item.semester || '',
          }
        : { ...initialForm },
    )

    setError('')
    setFeedback({ type: '', message: '' })
  }

  const closeModal = () => {
    if (submitting) return
    setActiveModal('')
    setEditingItem(null)
    setForm({ ...initialForm })
    setError('')
  }

  const handleSave = async (e) => {
    e.preventDefault()

    if (submitting) return

    const name = form.name.trim().replace(/\s+/g, ' ')

    if (!name) {
      setError('Please enter a name.')
      return
    }

    const secondValue =
      activeModal === 'subject'
        ? form.semester
        : form.proficiency

    if (!secondValue) {
      setError(
        activeModal === 'subject'
          ? 'Please select a semester.'
          : 'Please select proficiency.',
      )
      return
    }

    const collection = itemsByType[activeModal] || []

    const duplicate = collection.some(
      (item) =>
        item.name.toLowerCase() === name.toLowerCase() &&
        item.id !== editingItem?.id,
    )

    if (duplicate) {
      setError('This entry has already been added.')
      return
    }

    const { apiKey, entityLabel } = modalConfig[activeModal]
    const payload = buildSectionPayload(activeModal, name, form)

    setError('')
    setSubmitting(true)

    try {
      if (editingItem?.id) {
        await api[apiKey].update(editingItem.id, payload)
      } else {
        await api[apiKey].create(payload)
      }

      const refreshed = await fetchSectionItems(activeModal)
      setItemsByType((prev) => ({ ...prev, [activeModal]: refreshed }))
      setLoadErrors((prev) => ({ ...prev, [activeModal]: '' }))
      setFeedback({
        type: 'success',
        message: editingItem?.id
          ? `${entityLabel} updated successfully.`
          : `${entityLabel} added successfully.`,
      })
      setActiveModal('')
      setEditingItem(null)
      setForm({ ...initialForm })
    } catch (err) {
      setError(
        formatApiError(
          err,
          `Failed to save ${entityLabel.toLowerCase()}. Please try again.`,
        ),
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (type, id) => {
    if (deletingId) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this entry?',
    )

    if (!confirmed) return

    const { apiKey, entityLabel } = modalConfig[type]
    setDeletingId(id)
    setFeedback({ type: '', message: '' })

    try {
      await api[apiKey].remove(id)
      const refreshed = await fetchSectionItems(type)
      setItemsByType((prev) => ({ ...prev, [type]: refreshed }))
      setFeedback({
        type: 'success',
        message: `${entityLabel} deleted successfully.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: formatApiError(
          err,
          `Failed to delete ${entityLabel.toLowerCase()}. Please try again.`,
        ),
      })
    } finally {
      setDeletingId(null)
    }
  }

  const renderSection = (title, type) => {
    const items = itemsByType[type] || []
    const isLoading = loadingByType[type]
    const loadError = loadErrors[type]

    return (
      <section className="mb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-semibold text-slate-900">
            {title}
          </h3>

          <button
            type="button"
            onClick={() => openModal(type)}
            className="rounded-md bg-indigo-700 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-800"
          >
            + Add new
          </button>
        </div>

        {isLoading ? (
          <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-700 border-t-transparent" />
            <span>Loading {title.toLowerCase()}...</span>
          </div>
        ) : loadError ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span role="alert">{loadError}</span>
            <button
              type="button"
              onClick={() => handleRetrySection(type)}
              className="rounded border border-red-300 bg-white px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            You have not added any {title} yet.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {items.map((item) => {
              const subtitle =
                type === 'subject' ? item.semester : item.proficiency
              const isDeleting = deletingId === item.id

              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
                >
                  <div>
                    <p className="font-medium text-slate-800">
                      {item.name}
                    </p>

                    {subtitle && (
                      <p className="mt-1 text-sm text-slate-500">
                        {subtitle}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => openModal(type, item)}
                      disabled={isDeleting}
                      className="text-sm font-medium text-indigo-700 hover:underline disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(type, item.id)}
                      disabled={isDeleting}
                      className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    )
  }

  return (
    <div className="mt-7">
      {feedback.message && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`mb-6 rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-green-200 bg-green-50 text-green-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {renderSection('Technical Skills', 'skill')}

      {renderSection('Languages', 'language')}

      {renderSection('Subjects', 'subject')}

      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal()
          }}
        >
          <div
            className="w-full max-w-4xl rounded-xl bg-white shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="skills-modal-title"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <h3
                id="skills-modal-title"
                className="text-lg font-semibold text-slate-900"
              >
                {editingItem
                  ? modalConfig[activeModal].title.replace(
                      'Add New',
                      'Edit',
                    )
                  : modalConfig[activeModal].title}
              </h3>

              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                className="text-xl text-slate-500 hover:text-slate-800 disabled:opacity-50"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="grid gap-6 px-6 py-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="entryName"
                    className="mb-2 block text-sm font-medium text-slate-800"
                  >
                    {modalConfig[activeModal].label} *
                  </label>

                  <input
                    id="entryName"
                    type="text"
                    list={
                      activeModal === 'skill'
                        ? 'skill-suggestions'
                        : undefined
                    }
                    value={form.name}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        name: e.target.value,
                      }))
                    }
                    placeholder={modalConfig[activeModal].placeholder}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-600"
                  />

                  {activeModal === 'skill' && (
                    <datalist id="skill-suggestions">
                      {[
                        'C',
                        'C++',
                        'Java',
                        'Python',
                        'JavaScript',
                        'React',
                        'HTML',
                        'CSS',
                        'SQL',
                        'Machine Learning',
                        'Data Structures',
                        'Communication',
                        'Leadership',
                        'Problem Solving',
                      ].map((skill) => (
                        <option key={skill} value={skill} />
                      ))}
                    </datalist>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="entrySecondValue"
                    className="mb-2 block text-sm font-medium text-slate-800"
                  >
                    {modalConfig[activeModal].secondLabel} *
                  </label>

                  <select
                    id="entrySecondValue"
                    value={
                      activeModal === 'subject'
                        ? form.semester
                        : form.proficiency
                    }
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        [activeModal === 'subject'
                          ? 'semester'
                          : 'proficiency']: e.target.value,
                      }))
                    }
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-indigo-600"
                  >
                    <option value="">Select an option</option>

                    {(activeModal === 'subject'
                      ? semesters
                      : modalConfig[activeModal].secondOptions
                    ).map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <p className="px-6 pb-3 text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}

              <div className="flex justify-center border-t border-slate-100 px-6 py-5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-w-40 rounded-lg bg-indigo-700 px-8 py-3 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default SkillsSubjectsLanguages
