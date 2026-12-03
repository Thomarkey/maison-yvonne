export function EditActionButton({ label, onClick, className = '' }: {
  label: string
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      className={`edit-action-button ${className}`.trim()}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m14 5 5 5M4 20l4.2-.9L19 8.3a2.1 2.1 0 0 0-3-3L5.2 16.1 4 20Z" />
      </svg>
      <span>{label}</span>
    </button>
  )
}
