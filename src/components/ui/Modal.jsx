import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons.jsx';
import './Modal.css';

export function Modal({ isOpen, onClose, label, children }) {
  const closeRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      closeRef.current?.focus();
    });

    function handleKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current?.();
      }
    }

    document.addEventListener('keydown', handleKey);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="ui-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ui-modal"
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        <button
          ref={closeRef}
          type="button"
          className="ui-modal__close"
          aria-label="Close details"
          onClick={onClose}
        >
          <CloseIcon size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}
