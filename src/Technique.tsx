import { EQUIPMENT_LABEL, lookup, type Equipment, type Part } from './catalog.ts';
import { ARTS, type Art, type P, type Pose } from './poses.ts';
import type { Exercise } from './program.ts';
import { Screen } from './Screen.tsx';
import { useOnline, Video } from './Video.tsx';
import { VIDEOS } from './videos.ts';

const pts = (list: P[]) => list.map((p) => p.join(',')).join(' ');

function Gear({ equipment, at: [x, y], anchor }: { equipment: Equipment; at: P; anchor: P }) {
  const link = { x1: anchor[0], y1: anchor[1], x2: x, y2: y };
  switch (equipment) {
    case 'barra':
      return <><circle className="gear" cx={x} cy={y} r={8} /><circle className="gear solid" cx={x} cy={y} r={2} /></>;
    case 'mancuernas':
      return <path className="gear solid" d={`M${x - 7} ${y - 4}h3v8h-3zM${x + 4} ${y - 4}h3v8h-3zM${x - 4} ${y - 1}h8v2h-8z`} />;
    case 'pesa':
      return <><circle className="gear solid" cx={x} cy={y + 5} r={5} /><path className="gear" d={`M${x - 3} ${y + 2}a3 4 0 0 1 6 0`} /></>;
    case 'disco':
      return <><circle className="gear" cx={x} cy={y} r={6} /><circle className="gear" cx={x} cy={y} r={2} /></>;
    case 'balon':
      return <><circle className="gear" cx={x} cy={y} r={8} /><path className="gear" d={`M${x - 8} ${y}q8 5 16 0`} /></>;
    case 'cuerda':
      return <path className="gear" d={`M${x} ${y}Q${(x + anchor[0]) / 2} ${y - 14} ${(x + anchor[0]) / 2 + 2} ${(y + anchor[1]) / 2}T${anchor[0]} ${anchor[1]}`} />;
    case 'polea':
      return <><line className="gear" {...link} /><circle className="gear" cx={anchor[0]} cy={anchor[1]} r={3} /></>;
    case 'banda':
      return <line className="gear" strokeDasharray="4 4" {...link} />;
    case 'maquina':
      return <><line className="gear" {...link} /><circle className="gear solid" cx={x} cy={y} r={4} /></>;
    default:
      return null;
  }
}

function Figure({ art, pose, equipment, highlight, label }: { art: Art; pose: Pose; equipment: Equipment; highlight: Part[]; label: string }) {
  const cls = (part: Part) => `body${highlight.includes(part) ? ' hi' : ''}`;
  const arm = ([s, e, h]: [P, P, P], extra = '') => (
    <g className={extra}>
      <polyline className={cls('upperArm')} points={pts([s, e])} />
      <polyline className={cls('forearm')} points={pts([e, h])} />
    </g>
  );
  const leg = ([hip, k, a]: [P, P, P], extra = '') => (
    <g className={extra}>
      <polyline className={cls('thigh')} points={pts([hip, k])} />
      <polyline className={cls('shin')} points={pts([k, a])} />
    </g>
  );
  // En polea desde abajo (elevación lateral) se trabaja un brazo a la vez.
  const oneArm = equipment === 'polea' && art.anchor[1] > 50;
  const loads = !art.front ? [pose.load ?? pose.arm[2]] : oneArm ? [pose.arm[2]] : [pose.arm[2], pose.arm2![2]];
  return (
    <figure>
      <svg className="art" viewBox="-2 -4 104 100" role="img" aria-label={label}>
        <line className="scene" x1={2} y1={94} x2={98} y2={94} />
        {art.scene?.map(([x1, y1, x2, y2], i) => <line key={i} className="scene" x1={x1} y1={y1} x2={x2} y2={y2} />)}
        {pose.leg2 && leg(pose.leg2, art.front ? '' : 'far')}
        {!art.front && pose.arm2 && arm(pose.arm2, 'far')}
        {leg(pose.leg)}
        <polyline className={cls('torso')} points={pts(pose.torso)} />
        {art.front && <polyline className="body" points={pts([pose.arm2![0], pose.arm[0]])} />}
        {art.front && arm(pose.arm2!)}
        {arm(pose.arm)}
        <circle className="head" cx={pose.head[0]} cy={pose.head[1]} r={7} />
        {art.wheel && equipment === 'corporal' && <circle className="gear" cx={pose.arm[2][0]} cy={pose.arm[2][1]} r={7} />}
        {loads.map((at, i) => <Gear key={i} equipment={equipment} at={at} anchor={art.anchor} />)}
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

export function Technique({ exercise }: { exercise: Exercise }) {
  const { group, variation } = lookup(exercise.id);
  const art = ARTS[variation.art];
  const figure = (pose: Pose, label: string) => (
    <Figure art={art} pose={pose} equipment={variation.equipment} highlight={group.highlight} label={label} />
  );
  const video = VIDEOS[exercise.id];
  const online = useOnline();
  const search = `https://www.youtube.com/results?search_query=${encodeURIComponent(`cómo hacer ${exercise.name}`)}`;
  return (
    <Screen title={exercise.name} label={`Técnica de ${exercise.name}`}>
      {video && online ? (
        <Video id={video[0]} author={video[1]} title={exercise.name} />
      ) : (
        <>
          {!online && <p className="banner">Sin internet: te muestro el dibujo.</p>}
          <div className="poses">
            {figure(art.start, 'Inicio')}
            {figure(art.end, 'Final')}
          </div>
          {online && <p><a className="link" href={search} target="_blank" rel="noreferrer">Buscar video en YouTube</a></p>}
        </>
      )}
      <section className="card">
        <h2>Músculos</h2>
        <p className="target">{group.muscles}</p>
        <p className="note">Ayudan: {group.helpers}</p>
        <p className="note">Equipo: {EQUIPMENT_LABEL[variation.equipment]}</p>
      </section>
      <section className="card">
        <h2>3 claves</h2>
        <ol className="cues">{group.cues.map((c) => <li key={c}>{c}</li>)}</ol>
      </section>
    </Screen>
  );
}
