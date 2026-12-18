import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({ title, description, onClose, children, size = 'normal' }) {
  const titleId = useId();
  const descriptionId = useId();
  const cardRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // Ao abrir: foca o primeiro campo. Tab fica dentro do modal. Ao fechar: devolve o foco.
  useEffect(() => {
    const previous = document.activeElement;
    const card = cardRef.current;
    const fields = card.querySelectorAll(FOCUSABLE);
    const first = card.querySelector('[autofocus]') || [...fields].find(field => !field.classList.contains('modal-close')) || fields[0];
    first?.focus();

    function onKeyDown(event) {
      if (event.key === 'Escape') { event.stopPropagation(); closeRef.current(); return; }
      if (event.key !== 'Tab') return;
      const items = [...card.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const [start, end] = [items[0], items[items.length - 1]];
      if (event.shiftKey && document.activeElement === start) { event.preventDefault(); end.focus(); }
      else if (!event.shiftKey && document.activeElement === end) { event.preventDefault(); start.focus(); }
    }
    card.addEventListener('keydown', onKeyDown);
    return () => { card.removeEventListener('keydown', onKeyDown); if (previous instanceof HTMLElement) previous.focus(); };
  }, []);

  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && closeRef.current()}>
    <section ref={cardRef} className={`modal-card modal-${size}`} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}>
      <header className="modal-header"><div><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div><button className="modal-close" type="button" onClick={() => closeRef.current()} aria-label="Fechar"><X size={22} /></button></header>
      {children}
    </section>
  </div>;
}
