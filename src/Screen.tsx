import type { ReactNode } from 'react';

/** Pantalla completa; "Volver" y el botón atrás del celular la cierran. */
export function Screen({ title, label, children }: { title: string; label: string; children: ReactNode }) {
  return (
    <div className="screen" role="dialog" aria-label={label}>
      <div className="bar-top">
        <button onClick={() => history.back()}>← Volver</button>
        <h2>{title}</h2>
      </div>
      <main>{children}</main>
    </div>
  );
}
