import React from 'react';

// Título da página com as ações à direita, como no design
export function PageHeading({ title, actions, className = '' }) {
  return <header className="page-top"><h1 className={className}>{title}</h1><div className="spacer" />{actions}</header>;
}
