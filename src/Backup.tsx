import { useState } from 'react';
import { parseBackup, serialize } from './backup.ts';
import { allBody, allCardio, allPhotos, allSets, allSettings, replaceAll } from './db.ts';
import { Screen } from './Screen.tsx';

export function Backup({ today }: { today: string }) {
  const [message, setMessage] = useState('');

  async function exportData() {
    const [sets, cardio, settings, body, photos] = await Promise.all([allSets(), allCardio(), allSettings(), allBody(), allPhotos()]);
    const url = URL.createObjectURL(new Blob([await serialize({ sets, cardio, settings, body, photos })], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `gimnasio-${today}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMessage('Copia descargada. Guárdala fuera del celular.');
  }

  async function importData(file: File | undefined) {
    if (!file) return;
    try {
      const data = parseBackup(await file.text());
      if (!confirm('Esto reemplaza todo lo que hay en la app por lo de la copia. ¿Continuar?')) return;
      await replaceAll(data);
      location.reload();
    } catch {
      setMessage('Ese archivo no es una copia válida. No se cambió nada.');
    }
  }

  return (
    <Screen title="Copia" label="Copia de seguridad">
      <p>Tus datos viven solo en este celular. Haz una copia cada cierto tiempo.</p>
      <button className="primary wide" onClick={() => void exportData()}>Exportar copia</button>
      <p className="note">El archivo incluye tus fotos: compártelo con cuidado.</p>
      <label className="file">
        Importar copia
        <input type="file" accept="application/json,.json" onChange={(e) => { void importData(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      {message && <p className="banner" role="status">{message}</p>}
    </Screen>
  );
}
