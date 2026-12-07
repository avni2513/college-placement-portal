import './HelpWidget.css'

function HelpWidget() {
  return (
    <div className="floating-help-widget">
      <div className="help-speech-bubble">
        <p className="bubble-greeting">Hey there!</p>
        <p className="bubble-subtext">How can we help you?</p>
      </div>
      <button
        type="button"
        className="help-icon-button"
        aria-label="Open chat help"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </button>
    </div>
  )
}

export default HelpWidget
