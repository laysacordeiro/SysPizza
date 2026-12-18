import React from 'react';

export function Logo({ dark = false, className = 'brand' }) {
  return <img className={className} src={dark ? '/marca-syspizza-fundo-escuro.svg' : '/marca-syspizza-fundo-claro.svg'} alt="SysPizza" />;
}
