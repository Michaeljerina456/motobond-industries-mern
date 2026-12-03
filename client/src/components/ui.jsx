import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Box, X } from 'lucide-react'

export const inputClass =
  'w-full min-w-0 rounded-lg border border-[#8A692F]/55 bg-[#0A1733] px-3.5 py-3 text-sm font-normal text-[#FFFFFF] placeholder:text-[#C3CBD9]/70 outline-none transition focus:border-[#FFC857] focus:ring-2 focus:ring-[#D4A843]/35'

export const buttonClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition duration-200 focus-visible:ring-2 focus-visible:ring-[#FFC857] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050D24] disabled:cursor-not-allowed disabled:opacity-60'

export function Button({ secondary = false, className = '', ...props }) {
  const variant = secondary ? 'btn-secondary' : 'btn-primary'
  return <button {...props} className={`${buttonClass} ${variant} ${className}`} />
}

export function ActionLink({ to, children, secondary = false, className = '' }) {
  const variant = secondary ? 'btn-secondary' : 'btn-primary'
  return (
    <Link to={to} className={`${buttonClass} ${variant} ${className}`}>
      {children}
      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </Link>
  )
}

export function Logo({ light = true }) {
  return (
    <Link
      to="/"
      aria-label="Motobond Industries home"
      className="flex min-h-11 items-center gap-2.5"
    >
      <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="mb-logo-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFC857" />
            <stop offset="50%" stopColor="#D4A843" />
            <stop offset="100%" stopColor="#A87920" />
          </linearGradient>
        </defs>
        <rect
          width="40"
          height="40"
          rx="9"
          fill={light ? 'url(#mb-logo-gold)' : '#101F3D'}
        />
        <path
          d="M7 29V11h5l8 10 8-10h5v18h-6v-9l-7 8-7-8v9Z"
          fill={light ? '#050D24' : '#D4A843'}
        />
      </svg>
      <span>
        <span className="block text-xl font-bold leading-6 tracking-[-0.04em] text-[#FFFFFF]">
          MOTOBOND
        </span>
        <span className="block text-xs font-medium tracking-[0.31em] text-[#D4A843]">
          INDUSTRIES
        </span>
      </span>
    </Link>
  )
}

export function Photo({ src, alt, className = '', imgClassName = '', loading = 'lazy' }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const isAbsolute = className.includes('absolute')

  return (
    <div
      className={`${isAbsolute ? '' : 'relative'} overflow-hidden bg-[#0A1733] ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full min-h-40 flex-col items-center justify-center gap-3 p-5 text-center">
          <svg
            viewBox="0 0 140 100"
            className="h-20 w-28 shrink-0"
            role="img"
            aria-label="Adhesive tape illustration"
          >
            <ellipse cx="70" cy="55" rx="52" ry="34" fill="#A87920" />
            <ellipse cx="70" cy="44" rx="52" ry="34" fill="#D4A843" />
            <ellipse cx="70" cy="44" rx="23" ry="16" fill="#FFC857" />
            <ellipse cx="70" cy="48" rx="18" ry="11" fill="#050D24" />
          </svg>
          <span className="text-xs text-[#C3CBD9]">{alt}</span>
        </div>
      )}
    </div>
  )
}

export function Heading({ eyebrow, title, description }) {
  return (
    <div className="mb-9">
      <p className="mb-3 flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A843]">
        <span className="h-px w-6 bg-[#D4A843]" />
        {eyebrow}
      </p>
      <h1 className="text-3xl font-bold leading-tight tracking-[-0.03em] text-[#FFFFFF] md:text-[42px]">
        {title}
      </h1>
      {description && (
        <p className="mt-4 max-w-2xl text-base font-normal leading-7 text-[#C3CBD9]">
          {description}
        </p>
      )}
    </div>
  )
}

export function Field({ label, children }) {
  return (
    <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[#C3CBD9]">
      {label}
      {children}
    </label>
  )
}

export function Badge({ status }) {
  const isCritical = ['Critical', 'Inactive', 'Exhausted'].includes(status)
  const isWarning = ['Low stock', 'Pending', 'Processing'].includes(status)

  const style = isCritical
    ? 'border border-[#8A692F] bg-[#050D24] text-[#FFC857]'
    : isWarning
      ? 'border border-[#A87920] bg-[#D4A843] text-[#050D24]'
      : 'border border-[#8A692F]/55 bg-[#101F3D] text-[#D4A843]'

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}>
      {status}
    </span>
  )
}

export function Dialog({ title, children, close }) {
  const ref = useRef(null)
  const closeRef = useRef(close)
  closeRef.current = close

  useEffect(() => {
    const previous = document.activeElement
    const firstButton = ref.current?.querySelector('button')
    if (firstButton) firstButton.focus()
    else ref.current?.focus()

    function onKey(e) {
      if (e.key === 'Escape') closeRef.current()
      if (e.key !== 'Tab') return
      const items = Array.from(
        ref.current?.querySelectorAll(
          'button:not(:disabled),a,input,select,textarea,[tabindex="0"]',
        ) || [],
      )
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault()
        last?.focus()
      }
      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (previous && typeof previous.focus === 'function') previous.focus()
    }
  }, [])

  return (
    <div className="animate-fade fixed inset-0 z-50 flex items-center justify-center bg-[#050D24]/85 p-4 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-heading"
        ref={ref}
        tabIndex={-1}
        className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl border border-[#8A692F]/60 bg-[#101F3D] p-6 text-[#FFFFFF] shadow-2xl outline-none"
      >
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#8A692F]/35 pb-4">
          <h2 id="modal-heading" className="text-xl font-semibold text-[#FFFFFF]">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={close}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#C3CBD9] transition hover:bg-[#0A1733] hover:text-[#FFC857] focus-visible:ring-2"
          >
            <X className="h-5 w-5 shrink-0" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Table({ headers, rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#8A692F]/45 bg-[#101F3D] shadow-sm">
      <table className="w-full text-left">
        <thead className="bg-[#0A1733]">
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                className="whitespace-nowrap border-b border-[#8A692F]/35 px-5 py-4 text-xs font-semibold uppercase tracking-wide text-[#D4A843]"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row, i) => (
              <tr
                key={i}
                className="border-t border-[#8A692F]/20 transition hover:bg-[#0A1733]/75"
              >
                {row.map((cell, n) => (
                  <td key={n} className="min-w-28 px-5 py-4 text-sm font-normal text-[#C3CBD9]">
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={headers.length} className="px-6 py-14 text-center">
                <Box className="mx-auto mb-3 h-7 w-7 shrink-0 text-[#D4A843]" aria-hidden="true" />
                <p className="text-sm text-[#C3CBD9]">
                  No records found. Try another filter or add a record.
                </p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export function Pagination({ page, total, size = 8, onChange }) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm font-normal text-[#C3CBD9]">
        {total ? (page - 1) * size + 1 : 0}–{Math.min(page * size, total)} of {total} records
      </p>
      <div className="flex items-center gap-2">
        <Button secondary disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Previous
        </Button>
        <span className="px-2 text-sm font-semibold text-[#D4A843]">{page}</span>
        <Button secondary disabled={page * size >= total} onClick={() => onChange(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  )
}
