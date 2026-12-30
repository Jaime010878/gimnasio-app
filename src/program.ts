// Rutina base. Cada variación tiene su propio historial.
import { lookup } from './catalog.ts';
/** Lugar en la rutina. El id es el de la variación original. */
export interface Slot {
  id: string;
  sets: number;
  repMin: number;
  repMax: number;
  rest: number;
  /** Principal: no rota. */
  main?: boolean;
  /** Recibe una serie extra en las semanas 6 y 7. */
  lateralRaise?: boolean;
  /** Potencia o acondicionamiento: sin repeticiones en reserva. */
  athletic?: boolean;
  /** Qué se cuenta en cada serie; por defecto repeticiones. */
  unit?: 'metros' | 'segundos';
  note?: string;
}

/** Un hueco con la variación que toca. */
export interface Exercise extends Slot {
  name: string;
  step: number;
  bodyweight?: boolean;
  perLeg?: boolean;
}

export interface Day {
  id: string;
  /** 1 = lunes … 5 = viernes */
  weekday: number;
  name: string;
  focus: string;
  exercises: Slot[];
  cardio: string;
}

const ex = (id: string, sets: number, repMin: number, repMax: number, rest: number, extra: Partial<Slot> = {}): Slot =>
  ({ id, sets, repMin, repMax, rest, ...extra });

export function resolve(slot: Slot, id = slot.id): Exercise {
  const v = lookup(id).variation;
  return { ...slot, id, name: v.name, step: v.step, bodyweight: v.bodyweight, perLeg: v.perLeg };
}

const jump = () => ex('salto-cajon', 3, 5, 5, 90, { athletic: true });
const throws = () => ex('lanzamiento-balon', 3, 8, 8, 75, { athletic: true });
const ropes = () => ex('cuerdas-batalla', 3, 20, 30, 60, { athletic: true, unit: 'segundos' });
const swing = () => ex('swing-pesa', 3, 12, 15, 60, { athletic: true });
const carry = () => ex('granjero', 3, 30, 30, 75, { athletic: true, unit: 'metros' });
const thruster = () => ex('thruster-mancuernas', 3, 8, 10, 90, { athletic: true });

export const DAYS: Day[] = [
  {
    id: 'lun', weekday: 1, name: 'Lunes', focus: 'Cuádriceps y abdomen',
    exercises: [
      jump(),
      ex('sentadilla-barra', 4, 6, 8, 180, { main: true }),
      ex('prensa', 3, 10, 12, 120),
      ex('extension-cuadriceps', 3, 12, 15, 75),
      ex('curl-femoral-sentado', 3, 10, 12, 90),
      ex('pantorrilla-pie', 4, 10, 15, 60),
      ex('crunch-polea', 3, 10, 15, 60),
    ],
    cardio: '30 minutos de bicicleta muy suave',
  },
  {
    id: 'mar', weekday: 2, name: 'Martes', focus: 'Hombro, pecho y tríceps',
    exercises: [
      throws(),
      ex('press-hombro-mancuernas', 3, 6, 10, 150, { main: true }),
      ex('press-inclinado-mancuernas', 4, 8, 10, 120, { main: true }),
      ex('press-pecho-maquina', 3, 8, 12, 120),
      ex('elevacion-lateral-polea', 4, 12, 15, 60, { main: true, lateralRaise: true }),
      ex('triceps-sobre-cabeza', 3, 10, 12, 75),
      ex('triceps-abajo', 2, 12, 15, 60),
    ],
    cardio: '30 minutos de caminata inclinada',
  },
  {
    id: 'mie', weekday: 3, name: 'Miércoles', focus: 'Espalda, hombro posterior, bíceps y abdomen',
    exercises: [
      ex('dominadas-jalon', 4, 6, 10, 150, { main: true }),
      ex('remo-pecho-apoyado', 4, 8, 10, 90, { main: true }),
      ex('jalon-neutro', 2, 10, 12, 90),
      ex('pajaros-maquina', 3, 12, 20, 60),
      ex('curl-inclinado', 3, 8, 12, 75),
      ex('curl-martillo', 2, 10, 12, 60),
      ex('piernas-colgado', 3, 8, 15, 75),
      ropes(),
    ],
    cardio: '30 minutos de elíptica o caminata cómoda',
  },
  {
    id: 'jue', weekday: 4, name: 'Jueves', focus: 'Femoral y glúteo',
    exercises: [
      swing(),
      ex('peso-muerto-rumano', 4, 6, 10, 150, { main: true }),
      ex('hip-thrust', 3, 8, 12, 120, { main: true }),
      ex('sentadilla-bulgara', 3, 8, 10, 120),
      ex('curl-femoral-acostado', 3, 10, 15, 75),
      ex('pantorrilla-sentado', 4, 12, 20, 60),
      carry(),
    ],
    cardio: '30 minutos de caminata plana o bicicleta suave',
  },
  {
    id: 'vie', weekday: 5, name: 'Viernes', focus: 'Atlético, hombro y abdomen',
    exercises: [
      jump(),
      throws(),
      ex('elevacion-lateral-mancuernas', 3, 12, 20, 60, { main: true, lateralRaise: true }),
      ex('press-hombro-maquina', 3, 8, 12, 120),
      ex('press-inclinado-maquina', 3, 8, 12, 120),
      thruster(),
      swing(),
      ropes(),
      carry(),
      ex('rueda-abdominal', 3, 8, 12, 75),
    ],
    cardio: '30 minutos de caminata inclinada',
  },
];
