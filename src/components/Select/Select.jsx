import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'

// How long the menu takes to fold away (matches select-out in index.css).
const CLOSE_MS = 140
// Below this much room under the field, the menu opens upward instead.
const MIN_SPACE_BELOW = 240
const MENU_MAX_HEIGHT = 288
const GAP = 6

/**
 * A dropdown in the Mail Platform style: a field-shaped button whose arrow
 * flips, and a white menu card that unfolds under it (or above it, near the
 * bottom of the screen) and folds away again on close.
 *
 * Drop-in for the old native <select>: options are [{value, label}],
 * `placeholder` adds an empty first choice, and onChange receives
 * { target: { name, value } } with the value as a STRING -- exactly what a
 * native select gave, so every page and form handler keeps working.
 *
 * Keyboard (WAI-ARIA "select-only combobox"): focus stays on the field;
 * Arrow keys / Home / End move, Enter / Space pick, Escape / Tab close,
 * typing a letter jumps to the first matching choice.
 */
export default function Select({
  label,
  error,
  hint,
  id,
  options = [],
  placeholder,
  className = '',
  value,
  onChange,
  name,
  disabled = false,
  required,
  ...rest
}) {
  const autoId = useId()
  const selectId = id ?? autoId
  const listId = `${selectId}-list`
  const messageId = `${selectId}-msg`
  const hasMessage = Boolean(error || hint)

  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const closeTimer = useRef(null)
  const typeahead = useRef({ text: '', timer: null })

  // 'closed' | 'open' | 'closing' (still mounted while it folds away)
  const [state, setState] = useState('closed')
  const [active, setActive] = useState(-1)
  const [position, setPosition] = useState(null)
  const isOpen = state === 'open'

  const choices = useMemo(
    () => (placeholder !== undefined ? [{ value: '', label: placeholder }, ...options] : options),
    [options, placeholder],
  )
  const current = String(value ?? '')
  const selectedIndex = choices.findIndex((choice) => String(choice.value) === current)
  // A native select shows its first choice when the value matches none.
  const shown = choices[selectedIndex] ?? choices[0]
  const isPlaceholder = placeholder !== undefined && current === ''

  const place = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const below = window.innerHeight - rect.bottom
    const upward = below < MIN_SPACE_BELOW && rect.top > below
    const room = (upward ? rect.top : below) - GAP - 8
    setPosition({
      left: rect.left,
      width: rect.width,
      top: upward ? undefined : rect.bottom + GAP,
      bottom: upward ? window.innerHeight - rect.top + GAP : undefined,
      maxHeight: Math.max(120, Math.min(MENU_MAX_HEIGHT, room)),
      upward,
    })
  }, [])

  const open = useCallback(() => {
    if (disabled) return
    clearTimeout(closeTimer.current)
    place()
    setActive(selectedIndex >= 0 ? selectedIndex : 0)
    setState('open')
  }, [disabled, place, selectedIndex])

  const close = useCallback(() => {
    setState((now) => (now === 'open' ? 'closing' : now))
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setState('closed'), CLOSE_MS)
  }, [])

  const choose = (index) => {
    const choice = choices[index]
    if (!choice) return
    if (String(choice.value) !== current) {
      onChange?.({ target: { name, value: String(choice.value) } })
    }
    close()
  }

  useEffect(() => () => {
    clearTimeout(closeTimer.current)
    clearTimeout(typeahead.current.timer)
  }, [])

  // Close on a click anywhere else; follow the field when the page scrolls.
  useEffect(() => {
    if (!isOpen) return undefined
    const onPointerDown = (event) => {
      if (triggerRef.current?.contains(event.target) || menuRef.current?.contains(event.target)) return
      close()
    }
    const onMove = (event) => {
      if (menuRef.current?.contains(event.target)) return // scrolling the menu itself
      place()
    }
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('scroll', onMove, true)
    window.addEventListener('resize', onMove)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('scroll', onMove, true)
      window.removeEventListener('resize', onMove)
    }
  }, [isOpen, close, place])

  // Keep the highlighted choice visible inside the menu.
  useLayoutEffect(() => {
    if (!isOpen || active < 0) return
    menuRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [isOpen, active])

  const jumpTo = (key) => {
    if (choices.length === 0) return
    const buffer = typeahead.current
    clearTimeout(buffer.timer)
    buffer.text += key.toLowerCase()
    buffer.timer = setTimeout(() => { buffer.text = '' }, 500)
    const from = isOpen ? active : selectedIndex
    const order = [...choices.keys()].map((offset) => (from + 1 + offset) % choices.length)
    const match = order.find((index) => String(choices[index].label).toLowerCase().startsWith(buffer.text))
    if (match === undefined) return
    if (isOpen) setActive(match)
    else choose(match) // closed: like a native select, typing changes the value
  }

  const onKeyDown = (event) => {
    const last = choices.length - 1
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault()
        if (!isOpen) return open()
        setActive((index) => (event.key === 'ArrowDown' ? Math.min(last, index + 1) : Math.max(0, index - 1)))
        return undefined
      case 'Home':
      case 'End':
        if (!isOpen) return undefined
        event.preventDefault()
        setActive(event.key === 'Home' ? 0 : last)
        return undefined
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (isOpen) choose(active)
        else open()
        return undefined
      case 'Escape':
        if (!isOpen) return undefined
        // Close only the menu, not a dialog around it.
        event.preventDefault()
        event.stopPropagation()
        close()
        return undefined
      case 'Tab':
        if (isOpen) close()
        return undefined
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) jumpTo(event.key)
        return undefined
    }
  }

  const describedBy = [rest['aria-describedby'], hasMessage ? messageId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`.trim()}>
      {label && (
        <label className="field__label" htmlFor={selectId}>
          {label}
          {required && (
            <span className="field__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      <button
        {...rest}
        ref={triggerRef}
        id={selectId}
        type="button"
        role="combobox"
        className={`field__control select__trigger${isOpen ? ' select__trigger--open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={isOpen && active >= 0 ? `${listId}-${active}` : undefined}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={onKeyDown}
      >
        <span className={isPlaceholder ? 'select__value select__value--placeholder' : 'select__value'}>
          {shown?.label ?? ''}
        </span>
        <ChevronDown className="select__chevron" aria-hidden="true" />
      </button>

      {state !== 'closed' &&
        position &&
        createPortal(
          <ul
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-label={label || rest['aria-label']}
            className={`select-menu thin-scrollbar${position.upward ? ' select-menu--up' : ''}`}
            data-state={state}
            style={{
              left: position.left,
              width: position.width,
              top: position.top,
              bottom: position.bottom,
              maxHeight: position.maxHeight,
            }}
          >
            {choices.map((choice, index) => {
              const selected = index === selectedIndex
              return (
                <li
                  key={`${index}-${choice.value}`}
                  id={`${listId}-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={selected}
                  className={[
                    'select-menu__option',
                    selected && 'select-menu__option--selected',
                    index === active && 'select-menu__option--active',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  // mousedown: keep focus on the field (no blur flicker).
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(index)}
                >
                  <span className="select-menu__label">{choice.label}</span>
                  {selected && <Check className="select-menu__check" aria-hidden="true" />}
                </li>
              )
            })}
            {choices.length === 0 && <li className="select-menu__empty">No options</li>}
          </ul>,
          document.body,
        )}

      {hasMessage && (
        <p
          id={messageId}
          className={error ? 'field__error' : 'field__hint'}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </p>
      )}
    </div>
  )
}
