import { useState } from 'react';
import { EQUIPMENT_LABEL, lookup } from './catalog.ts';
import type { Exercise } from './program.ts';
import { Screen } from './Screen.tsx';

export function Swap({ current, onPick }: { current: Exercise; onPick: (id: string, scope: 'hoy' | 'bloque') => void }) {
  const [chosen, setChosen] = useState('');
  const options = lookup(current.id).group.variations.filter((v) => v.id !== current.id);
  return (
    <Screen title="Cambiar" label={`Cambiar ${current.name}`}>
      <p className="note">En lugar de {current.name}. Cada uno guarda su propio historial.</p>
      {options.map((v) => (
        <div key={v.id}>
          <button className="option" aria-pressed={chosen === v.id} onClick={() => setChosen(v.id)}>
            {v.name}
            <span>{EQUIPMENT_LABEL[v.equipment]}</span>
          </button>
          {chosen === v.id && (
            <div className="scope">
              <button className="primary" onClick={() => onPick(v.id, 'hoy')}>Solo hoy</button>
              <button className="primary" onClick={() => onPick(v.id, 'bloque')}>Todo el bloque</button>
            </div>
          )}
        </div>
      ))}
    </Screen>
  );
}
