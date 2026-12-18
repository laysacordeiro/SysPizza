import React from 'react';

// Rodapé dos formulários: ação extra à esquerda, Cancelar e a ação principal à direita
export function ModalActions({ onCancel, submitLabel = 'Salvar', busy = false, icon: Icon, start }) {
  return <footer className="modal-actions">
    {start && <div className="start">{start}</div>}
    <button className="btn btn-secondary" type="button" onClick={onCancel} disabled={busy}>Cancelar</button>
    <button className="btn btn-primary" type="submit" disabled={busy}>{Icon && <Icon size={20} />}{busy ? 'Salvando…' : submitLabel}</button>
  </footer>;
}
