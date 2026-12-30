// Alternativas: cada grupo trabaja el mismo músculo con el mismo patrón de movimiento.
export type Equipment = 'barra' | 'mancuernas' | 'maquina' | 'polea' | 'corporal' | 'banda' | 'disco' | 'pesa' | 'balon' | 'cuerda';

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  barra: 'Barra', mancuernas: 'Mancuernas', maquina: 'Máquina', polea: 'Polea',
  corporal: 'Peso corporal', banda: 'Banda elástica', disco: 'Disco', pesa: 'Pesa rusa',
  balon: 'Balón medicinal', cuerda: 'Cuerdas',
};

export type Part = 'torso' | 'upperArm' | 'forearm' | 'thigh' | 'shin';

export interface Variation {
  id: string;
  name: string;
  equipment: Equipment;
  art: string;
  step: number;
  bodyweight?: boolean;
  perLeg?: boolean;
}

export interface Group {
  muscles: string;
  helpers: string;
  cues: [string, string, string];
  highlight: Part[];
  variations: Variation[];
}

type Row = [id: string, name: string, equipment: Equipment, extra?: Partial<Variation>];

function group(art: string, muscles: string, helpers: string, highlight: Part[], cues: Group['cues'], rows: Row[], small = false): Group {
  return {
    muscles, helpers, highlight, cues,
    variations: rows.map(([id, name, equipment, extra]) => ({
      id, name, equipment, art,
      // 2,5 kg en barra y máquinas; 1 kg en mancuernas y ejercicios pequeños.
      step: small || !['barra', 'maquina', 'polea'].includes(equipment) ? 1 : 2.5,
      bodyweight: equipment === 'corporal' || equipment === 'banda' || equipment === 'cuerda',
      ...extra,
    })),
  };
}

export const GROUPS: Group[] = [
  group('squat', 'Cuádriceps', 'Glúteos y abdomen', ['thigh'],
    ['Pies al ancho de hombros, talones pegados al piso.', 'Aprieta el abdomen antes de bajar.', 'Las rodillas siguen la dirección de los pies.'], [
      ['sentadilla-barra', 'Sentadilla con barra', 'barra'],
      ['sentadilla-smith', 'Sentadilla en multipower', 'maquina'],
      ['sentadilla-mancuernas', 'Sentadilla con mancuernas', 'mancuernas'],
      ['sentadilla-pesa', 'Sentadilla copa con pesa rusa', 'pesa'],
    ]),
  group('legpress', 'Cuádriceps', 'Glúteos', ['thigh'],
    ['Espalda y cadera pegadas al respaldo.', 'Baja hasta donde la cadera no se despegue.', 'No bloquees las rodillas arriba.'], [
      ['prensa', 'Prensa', 'maquina'],
      ['hack', 'Sentadilla hack', 'maquina'],
      ['zancada-caminando', 'Zancadas caminando', 'mancuernas', { art: 'split', perLeg: true }],
      ['sentadilla-frontal', 'Sentadilla frontal', 'barra', { art: 'squat' }],
      ['subida-cajon', 'Subida al cajón', 'corporal', { art: 'split', perLeg: true }],
    ]),
  group('kneeExt', 'Cuádriceps', 'Ninguno: es un ejercicio de aislamiento', ['thigh'],
    ['Alinea la rodilla con el eje de la máquina.', 'Sube hasta estirar y aprieta un segundo.', 'Baja lento, sin dejar caer el peso.'], [
      ['extension-cuadriceps', 'Extensión de cuádriceps', 'maquina'],
      ['extension-polea', 'Extensión en polea, una pierna', 'polea', { perLeg: true }],
      ['extension-banda', 'Extensión con banda', 'banda'],
      ['sissy', 'Sentadilla sissy', 'corporal', { art: 'squat' }],
    ]),
  group('curlSeated', 'Femorales', 'Pantorrillas', ['thigh'],
    ['Fija bien los muslos con el rodillo.', 'Lleva los talones hacia atrás sin mover la cadera.', 'Regresa lento hasta casi estirar.'], [
      ['curl-femoral-sentado', 'Curl femoral sentado', 'maquina'],
      ['curl-femoral-polea', 'Curl femoral de pie en polea', 'polea', { perLeg: true }],
      ['curl-femoral-banda', 'Curl femoral sentado con banda', 'banda'],
      ['curl-nordico', 'Curl nórdico', 'corporal', { art: 'curlLying' }],
    ]),
  group('calfStand', 'Pantorrillas', 'Tobillos', ['shin'],
    ['Baja el talón todo lo que puedas.', 'Sube hasta la punta y aprieta.', 'Rodillas casi rectas, sin rebotes.'], [
      ['pantorrilla-pie', 'Pantorrilla de pie', 'maquina'],
      ['pantorrilla-mancuerna', 'Pantorrilla a una pierna con mancuerna', 'mancuernas', { perLeg: true }],
      ['pantorrilla-barra', 'Pantorrilla de pie con barra', 'barra'],
      ['pantorrilla-libre', 'Pantorrilla en escalón', 'corporal'],
    ]),
  group('crunch', 'Abdomen', 'Oblicuos', ['torso'],
    ['Enrolla la espalda: costillas hacia la cadera.', 'La cadera se queda quieta.', 'Suelta el aire al contraer.'], [
      ['crunch-polea', 'Crunch en polea', 'polea'],
      ['crunch-maquina', 'Crunch en máquina', 'maquina'],
      ['crunch-disco', 'Crunch con disco', 'disco'],
      ['crunch-banda', 'Crunch con banda', 'banda'],
    ], true),
  group('ohp', 'Hombro (parte delantera y lateral)', 'Tríceps', ['upperArm'],
    ['Abdomen firme, sin arquear la espalda baja.', 'Codos un poco delante del cuerpo.', 'Sube en línea recta y baja hasta la altura de las orejas.'], [
      ['press-hombro-mancuernas', 'Press de hombro con mancuernas sentado', 'mancuernas'],
      ['press-hombro-maquina', 'Press de hombro en máquina', 'maquina'],
      ['press-militar', 'Press militar con barra', 'barra'],
      ['press-hombro-polea', 'Press de hombro en polea', 'polea'],
      ['press-hombro-pesa', 'Press de hombro con pesas rusas', 'pesa'],
    ]),
  group('incline', 'Pecho superior', 'Hombro delantero y tríceps', ['upperArm'],
    ['Banco a unos 30 grados.', 'Junta los omóplatos contra el banco.', 'Baja con control hasta la parte alta del pecho.'], [
      ['press-inclinado-mancuernas', 'Press inclinado con mancuernas', 'mancuernas'],
      ['press-inclinado-maquina', 'Press inclinado en máquina', 'maquina'],
      ['press-inclinado-barra', 'Press inclinado con barra', 'barra'],
      ['press-inclinado-polea', 'Press inclinado en polea', 'polea'],
    ]),
  group('chest', 'Pecho', 'Tríceps y hombro delantero', ['upperArm'],
    ['Omóplatos atrás y abajo.', 'Manos a la altura del pecho medio.', 'Empuja sin adelantar los hombros.'], [
      ['press-pecho-maquina', 'Press de pecho en máquina', 'maquina'],
      ['press-banca', 'Press de banca', 'barra'],
      ['press-plano-mancuernas', 'Press plano con mancuernas', 'mancuernas'],
      ['press-pecho-polea', 'Press de pecho en polea', 'polea'],
      ['flexiones', 'Flexiones', 'corporal'],
    ]),
  group('lateral', 'Hombro lateral', 'Trapecio', ['upperArm'],
    ['Sube con los codos, no con las manos.', 'Llega a la altura del hombro, no más.', 'Sin impulso: baja en dos segundos.'], [
      ['elevacion-lateral-polea', 'Elevación lateral en polea', 'polea'],
      ['elevacion-lateral-mancuernas', 'Elevación lateral con mancuernas', 'mancuernas'],
      ['elevacion-lateral-maquina', 'Elevación lateral en máquina', 'maquina'],
      ['elevacion-lateral-banda', 'Elevación lateral con banda', 'banda'],
      ['elevacion-lateral-disco', 'Elevación lateral con discos', 'disco'],
    ], true),
  group('triOver', 'Tríceps (cabeza larga)', 'Abdomen', ['upperArm'],
    ['Codos apuntando arriba y quietos.', 'Baja hasta sentir el estiramiento.', 'Estira el codo por completo.'], [
      ['triceps-sobre-cabeza', 'Extensión de tríceps sobre la cabeza', 'polea'],
      ['triceps-cabeza-mancuerna', 'Extensión sobre la cabeza con mancuerna', 'mancuernas'],
      ['press-frances', 'Press francés con barra', 'barra'],
      ['triceps-cabeza-banda', 'Extensión sobre la cabeza con banda', 'banda'],
    ], true),
  group('triDown', 'Tríceps', 'Antebrazo', ['upperArm'],
    ['Codos pegados a las costillas.', 'Solo se mueve el antebrazo.', 'Estira del todo y aprieta abajo.'], [
      ['triceps-abajo', 'Extensión de tríceps hacia abajo', 'polea'],
      ['triceps-cuerda', 'Tríceps en polea con cuerda', 'polea'],
      ['fondos-maquina', 'Fondos en máquina', 'maquina'],
      ['triceps-banda', 'Extensión hacia abajo con banda', 'banda'],
      ['patada-triceps', 'Patada de tríceps con mancuerna', 'mancuernas'],
      ['fondos-banco', 'Fondos en banco', 'corporal'],
    ], true),
  group('vpull', 'Espalda (dorsal)', 'Bíceps', ['torso'],
    ['Empieza bajando los hombros.', 'Lleva los codos hacia las costillas.', 'Sube hasta estirar los brazos.'], [
      ['dominadas-jalon', 'Dominadas o jalón al pecho', 'polea', { bodyweight: true }],
      ['dominadas-lastre', 'Dominadas con lastre', 'corporal', { art: 'pullup' }],
      ['jalon-maquina', 'Jalón en máquina de palancas', 'maquina'],
      ['dominadas-banda', 'Dominadas asistidas con banda', 'banda', { art: 'pullup' }],
    ]),
  group('row', 'Espalda media', 'Bíceps y hombro posterior', ['torso'],
    ['Pecho arriba y espalda neutra.', 'Tira con los codos hacia atrás.', 'Junta los omóplatos al final.'], [
      ['remo-pecho-apoyado', 'Remo con pecho apoyado', 'maquina'],
      ['remo-polea', 'Remo sentado en polea', 'polea', { art: 'rowSeated' }],
      ['remo-barra', 'Remo con barra', 'barra', { art: 'rowBent' }],
      ['remo-mancuernas', 'Remo inclinado con mancuernas', 'mancuernas'],
      ['remo-banda', 'Remo sentado con banda', 'banda', { art: 'rowSeated' }],
    ]),
  group('vpull', 'Espalda (dorsal)', 'Bíceps', ['torso'],
    ['Palmas enfrentadas y muñecas rectas.', 'Codos pegados al cuerpo al bajar.', 'No te eches atrás para mover más peso.'], [
      ['jalon-neutro', 'Jalón con agarre neutro', 'polea'],
      ['dominadas-neutras', 'Dominadas con agarre neutro', 'corporal', { art: 'pullup' }],
      ['jalon-neutro-maquina', 'Jalón neutro en máquina', 'maquina'],
      ['jalon-neutro-banda', 'Jalón neutro con banda', 'banda'],
    ]),
  group('rearFly', 'Hombro posterior', 'Espalda media', ['upperArm'],
    ['Codos un poco doblados y fijos.', 'Abre los brazos hacia afuera, no hacia atrás.', 'Sin encoger los hombros.'], [
      ['pajaros-maquina', 'Pájaros en máquina', 'maquina'],
      ['pajaros-mancuernas', 'Pájaros con mancuernas', 'mancuernas'],
      ['pajaros-polea', 'Pájaros en polea cruzada', 'polea'],
      ['pajaros-banda', 'Separaciones con banda', 'banda'],
    ], true),
  group('curlIncline', 'Bíceps', 'Antebrazo', ['upperArm'],
    ['Deja el brazo colgar y estira del todo.', 'El codo no se adelanta.', 'Gira la palma hacia arriba al subir.'], [
      ['curl-inclinado', 'Curl inclinado con mancuernas', 'mancuernas'],
      ['curl-predicador', 'Curl predicador en máquina', 'maquina'],
      ['curl-barra', 'Curl con barra', 'barra', { art: 'curl' }],
      ['curl-bayesiano', 'Curl en polea por detrás del cuerpo', 'polea', { art: 'curl' }],
    ], true),
  group('curl', 'Bíceps y braquial', 'Antebrazo', ['upperArm', 'forearm'],
    ['Pulgares arriba todo el tiempo.', 'Codos quietos a los lados.', 'Sin balancear el cuerpo.'], [
      ['curl-martillo', 'Curl martillo', 'mancuernas'],
      ['martillo-polea', 'Curl martillo en polea con cuerda', 'polea'],
      ['martillo-banda', 'Curl martillo con banda', 'banda'],
      ['martillo-disco', 'Curl con disco, agarre neutro', 'disco'],
    ], true),
  group('legRaise', 'Abdomen (parte baja)', 'Flexores de cadera', ['torso'],
    ['Mete la pelvis antes de subir.', 'Sube sin balancearte.', 'Baja lento hasta abajo.'], [
      ['piernas-colgado', 'Elevación de piernas colgado', 'corporal'],
      ['rodillas-silla', 'Elevación de rodillas en silla romana', 'maquina', { bodyweight: true }],
      ['piernas-polea', 'Elevación de rodillas en polea baja', 'polea'],
      ['piernas-disco', 'Elevación de piernas con disco', 'disco'],
    ], true),
  group('rdl', 'Femorales', 'Glúteos y espalda baja', ['thigh'],
    ['Lleva la cadera atrás, rodillas apenas dobladas.', 'El peso va pegado a las piernas.', 'Espalda recta todo el recorrido.'], [
      ['peso-muerto-rumano', 'Peso muerto rumano', 'barra'],
      ['rumano-mancuernas', 'Rumano con mancuernas', 'mancuernas'],
      ['rumano-smith', 'Rumano en multipower', 'maquina'],
      ['rumano-polea', 'Tirón entre piernas en polea', 'polea'],
      ['rumano-pesa', 'Rumano con pesa rusa', 'pesa'],
    ]),
  group('thrust', 'Glúteos', 'Femorales', ['thigh'],
    ['Apoya la parte baja de los omóplatos en el banco.', 'Mentón abajo y costillas metidas.', 'Arriba aprieta glúteos sin arquear la espalda.'], [
      ['hip-thrust', 'Hip thrust', 'barra'],
      ['hip-thrust-maquina', 'Hip thrust en máquina', 'maquina'],
      ['hip-thrust-mancuerna', 'Hip thrust con mancuerna', 'mancuernas'],
      ['puente-una-pierna', 'Puente de glúteo a una pierna', 'corporal', { perLeg: true }],
    ]),
  group('split', 'Glúteos y cuádriceps', 'Femorales', ['thigh'],
    ['Torso un poco inclinado hacia adelante.', 'Baja recto, con el peso en el pie de adelante.', 'Empuja con todo el pie.'], [
      ['sentadilla-bulgara', 'Sentadilla búlgara', 'mancuernas', { bodyweight: true, perLeg: true }],
      ['bulgara-smith', 'Búlgara en multipower', 'maquina', { perLeg: true }],
      ['zancada-atras', 'Zancada hacia atrás con barra', 'barra', { perLeg: true }],
      ['zancada-polea', 'Zancada hacia atrás en polea', 'polea', { perLeg: true }],
    ]),
  group('curlLying', 'Femorales', 'Pantorrillas', ['thigh'],
    ['Cadera pegada al banco.', 'Sube los talones hacia los glúteos.', 'Baja en dos o tres segundos.'], [
      ['curl-femoral-acostado', 'Curl femoral acostado', 'maquina'],
      ['curl-mancuerna-pies', 'Curl femoral con mancuerna en los pies', 'mancuernas'],
      ['curl-acostado-polea', 'Curl femoral acostado en polea', 'polea'],
      ['curl-acostado-banda', 'Curl femoral acostado con banda', 'banda'],
    ]),
  group('calfSeat', 'Pantorrillas (sóleo)', 'Tobillos', ['shin'],
    ['Apoya el peso sobre los muslos, cerca de las rodillas.', 'Baja el talón hasta estirar.', 'Haz una pausa arriba y otra abajo.'], [
      ['pantorrilla-sentado', 'Pantorrilla sentado', 'maquina'],
      ['sentado-mancuernas', 'Pantorrilla sentado con mancuernas', 'mancuernas'],
      ['sentado-barra', 'Pantorrilla sentado con barra', 'barra'],
      ['sentado-disco', 'Pantorrilla sentado con disco', 'disco'],
    ]),
  group('facePull', 'Hombro posterior', 'Trapecio y manguito rotador', ['upperArm'],
    ['Tira hacia la frente.', 'Codos altos, a la altura de los hombros.', 'Termina con las manos a los lados de la cabeza.'], [
      ['face-pull', 'Face pull', 'polea'],
      ['face-pull-banda', 'Face pull con banda', 'banda'],
      ['face-pull-mancuernas', 'Remo alto a la cara con mancuernas', 'mancuernas'],
      ['face-pull-maquina', 'Remo alto en máquina', 'maquina'],
    ], true),
  group('curl', 'Bíceps', 'Antebrazo', ['upperArm'],
    ['Codos quietos a los lados.', 'Sube sin mover los hombros.', 'Baja hasta estirar el brazo.'], [
      ['curl-polea', 'Curl en polea', 'polea'],
      ['curl-z', 'Curl con barra Z', 'barra'],
      ['curl-alterno', 'Curl alterno con mancuernas', 'mancuernas'],
      ['curl-maquina', 'Curl en máquina', 'maquina'],
      ['curl-banda', 'Curl con banda', 'banda'],
    ], true),
  group('rollout', 'Abdomen', 'Dorsal y hombros', ['torso'],
    ['Pelvis metida antes de salir.', 'Avanza solo hasta donde no se hunda la espalda.', 'Regresa empujando con el abdomen.'], [
      ['rueda-abdominal', 'Rueda abdominal', 'corporal'],
      ['rollout-barra', 'Rodada con barra', 'barra'],
      ['rollout-polea', 'Plancha con jalón en polea', 'polea'],
      ['rollout-mancuernas', 'Rodada con mancuernas redondas', 'mancuernas'],
    ], true),
  group('jump', 'Piernas (potencia)', 'Glúteos y pantorrillas', ['thigh', 'shin'],
    ['Lleva la cadera atrás y salta con los brazos.', 'Cae suave, con las rodillas dobladas.', 'Baja del cajón caminando, sin saltar.'], [
      ['salto-cajon', 'Salto al cajón', 'corporal'],
      ['salto-mancuernas', 'Salto con mancuernas ligeras', 'mancuernas'],
      ['salto-banda', 'Salto con banda', 'banda'],
      ['salto-balon', 'Salto con balón medicinal', 'balon'],
    ]),
  group('throw', 'Pecho y hombro (potencia)', 'Tríceps y abdomen', ['upperArm'],
    ['Pies firmes y abdomen apretado.', 'Empuja lo más rápido que puedas.', 'Cada repetición empieza desde quieto.'], [
      ['lanzamiento-balon', 'Lanzamiento de balón medicinal', 'balon'],
      ['flexion-explosiva', 'Flexiones explosivas', 'corporal', { art: 'pushup' }],
      ['empuje-banda', 'Empuje explosivo con banda', 'banda'],
      ['empuje-pesa', 'Press con impulso con pesa rusa', 'pesa'],
    ]),
  group('ropes', 'Todo el cuerpo (acondicionamiento)', 'Hombros y abdomen', ['upperArm', 'torso'],
    ['Rodillas un poco dobladas y espalda recta.', 'Mueve los brazos rápido y parejo.', 'Respira sin aguantar el aire.'], [
      ['cuerdas-batalla', 'Cuerdas de batalla', 'cuerda'],
      ['azote-balon', 'Azotes con balón medicinal', 'balon'],
      ['golpes-mancuernas', 'Golpes rápidos con mancuernas ligeras', 'mancuernas'],
      ['brazadas-banda', 'Brazadas rápidas con banda', 'banda'],
    ]),
  group('swing', 'Glúteos y femorales (potencia)', 'Espalda baja y abdomen', ['thigh'],
    ['El impulso sale de la cadera, no de los brazos.', 'Espalda recta todo el tiempo.', 'Aprieta glúteos arriba.'], [
      ['swing-pesa', 'Swing con pesa rusa', 'pesa'],
      ['swing-mancuerna', 'Swing con mancuerna', 'mancuernas'],
      ['swing-disco', 'Swing con disco', 'disco'],
      ['swing-banda', 'Tirón de cadera con banda', 'banda'],
    ]),
  group('carry', 'Agarre y abdomen', 'Trapecio y piernas', ['forearm', 'torso'],
    ['Pecho arriba y hombros atrás.', 'Pasos cortos y firmes.', 'No te inclines hacia ningún lado.'], [
      ['granjero', 'Caminata del granjero', 'mancuernas'],
      ['granjero-pesa', 'Caminata con pesas rusas', 'pesa'],
      ['granjero-barra', 'Caminata con barra hexagonal', 'barra'],
      ['granjero-disco', 'Caminata con discos en pinza', 'disco'],
    ]),
  group('thruster', 'Todo el cuerpo (potencia)', 'Hombros y piernas', ['thigh', 'upperArm'],
    ['Baja en sentadilla con el peso en los hombros.', 'Sube fuerte y aprovecha el impulso para empujar.', 'Termina con los brazos estirados arriba.'], [
      ['thruster-mancuernas', 'Sentadilla con press (thruster)', 'mancuernas'],
      ['thruster-barra', 'Thruster con barra', 'barra'],
      ['thruster-pesa', 'Thruster con pesas rusas', 'pesa'],
      ['wall-ball', 'Lanzamientos a la pared (wall ball)', 'balon'],
    ]),
];

const INDEX = new Map(GROUPS.flatMap((g) => g.variations.map((v) => [v.id, { group: g, variation: v }] as const)));

export function lookup(id: string) {
  const found = INDEX.get(id);
  if (!found) throw new Error(`Ejercicio desconocido: ${id}`);
  return found;
}
