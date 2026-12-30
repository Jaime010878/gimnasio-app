import { useEffect, useState } from 'react';
import { getSetting, setSetting } from './db.ts';

/** Gramos por kilo de peso al día (Morton y col., 2018). */
const PER_KG = 1.6;

export function Protein({ date }: { date: string }) {
  const [weight, setWeight] = useState('');
  const [eaten, setEaten] = useState<number | null>(null);
  const [amount, setAmount] = useState('');

  useEffect(() => {
    void getSetting('bodyWeight').then((w) => setWeight(w ?? ''));
    void getSetting(`protein:${date}`).then((g) => setEaten(Number(g ?? 0)));
  }, [date]);

  if (eaten === null) return null;

  const kg = Number(weight.replace(',', '.'));
  const goal = kg >= 30 && kg <= 250 ? Math.round(kg * PER_KG) : 0;

  function add(grams: number) {
    if (!Number.isFinite(grams) || grams === 0) return;
    const total = Math.max(0, eaten! + Math.round(grams));
    setEaten(total);
    setAmount('');
    void setSetting(`protein:${date}`, String(total));
  }

  return (
    <section className={`card protein${goal && eaten >= goal ? ' complete' : ''}`} aria-label="Proteína de hoy">
      <h2>Proteína de hoy</h2>
      <p className="target">{goal ? `${eaten} de ${goal} g` : `${eaten} g · anota tu peso para ver la meta`}</p>
      {goal > 0 && <progress value={Math.min(eaten, goal)} max={goal} />}
      <label className="field">
        Tu peso (kg)
        <input
          type="text"
          inputMode="decimal"
          value={weight}
          onChange={(e) => { setWeight(e.target.value); void setSetting('bodyWeight', e.target.value); }}
        />
      </label>
      <div className="adds">
        {[10, 25, 40].map((g) => <button key={g} onClick={() => add(g)}>+{g} g</button>)}
      </div>
      <form className="adds" onSubmit={(e) => { e.preventDefault(); add(Number(amount.replace(',', '.'))); }}>
        <input type="text" aria-label="Otra cantidad en gramos" placeholder="Otra cantidad" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <button>Sumar</button>
      </form>
      <p className="note">Meta: 1,6 g por kilo al día. Para quitar, escribe un número negativo. Si tienes problemas de riñón u otra condición, pregunta antes a tu médico.</p>
    </section>
  );
}
