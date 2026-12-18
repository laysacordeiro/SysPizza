import React, { useState } from 'react';
import { Modal } from './Modal.jsx';
import { FormField, FieldControl } from './FormField.jsx';

// Substitui window.confirm e window.prompt mantendo o visual do sistema.
// Com reasonLabel, mostra um campo de motivo (opcional) e o envia no onConfirm.
export function ConfirmDialog({ title, message, confirmLabel = 'Confirmar', danger = false, reasonLabel, reasonPlaceholder, onConfirm, onCancel }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try { await onConfirm(reason.trim() || null); } finally { setBusy(false); }
  }
  return <Modal title={title} description={message} onClose={onCancel} size="narrow">
    <form className="modal-form" onSubmit={submit}>
      {reasonLabel && <FormField label={reasonLabel} optional><FieldControl maxLength={200} value={reason} onChange={event => setReason(event.target.value)} placeholder={reasonPlaceholder} /></FormField>}
      <div className="modal-actions"><button className="btn btn-secondary" type="button" onClick={onCancel}>Cancelar</button><button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} type="submit" disabled={busy}>{busy ? 'Aguarde…' : confirmLabel}</button></div>
    </form>
  </Modal>;
}
