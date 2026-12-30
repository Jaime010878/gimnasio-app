// Dibujos propios: figura de palitos en un cuadro de 100 × 100. El piso está en y = 92.
export type P = [number, number];
export type Line = [number, number, number, number];

export interface Pose {
  head: P;
  /** hombro, cadera */
  torso: [P, P];
  /** hombro, codo, mano */
  arm: [P, P, P];
  /** cadera, rodilla, tobillo */
  leg: [P, P, P];
  arm2?: [P, P, P];
  leg2?: [P, P, P];
  /** Dónde va el peso; si falta, en la mano. */
  load?: P;
}

export interface Art {
  start: Pose;
  end: Pose;
  /** Punto del que sale la polea, la banda o la palanca. */
  anchor: P;
  scene?: Line[];
  /** Vista de frente: el peso va en las dos manos. */
  front?: boolean;
  wheel?: boolean;
}

/** Vista de lado: torso, brazo y pierna salen de cuatro o cinco puntos. */
function side(head: P, shoulder: P, elbow: P, hand: P, hip: P, knee: P, ankle: P, more: Partial<Pose> = {}): Pose {
  return { head, torso: [shoulder, hip], arm: [shoulder, elbow, hand], leg: [hip, knee, ankle], ...more };
}

/** Vista de frente: se define el lado derecho y el izquierdo es su espejo. */
function front(elbow: P, hand: P): Pose {
  const m = ([x, y]: P): P => [100 - x, y];
  const shoulder: P = [60, 29];
  return {
    head: [50, 16], torso: [[50, 27], [50, 56]],
    arm: [shoulder, elbow, hand], arm2: [m(shoulder), m(elbow), m(hand)],
    leg: [[50, 56], [57, 74], [59, 91]], leg2: [[50, 56], [43, 74], [41, 91]],
  };
}

const bench = (x1: number, y: number, x2: number): Line[] => [[x1, y, x2, y], [x1 + 4, y, x1 + 4, 92], [x2 - 4, y, x2 - 4, 92]];
const seatBack: Line[] = [[28, 32, 30, 63], [30, 63, 60, 63], [45, 63, 45, 92]];

const standing = (elbow: P, hand: P, more: Partial<Pose> = {}) =>
  side([50, 16], [48, 28], elbow, hand, [48, 55], [50, 73], [49, 91], more);
const seatedLeg = (ankle: P, load: P = ankle) =>
  side([36, 18], [36, 30], [38, 46], [44, 56], [38, 58], [62, 58], ankle, { load });
const lyingCurl = (ankle: P) =>
  side([14, 50], [24, 57], [22, 72], [30, 74], [48, 59], [70, 60], ankle, { load: ankle });
const hipThrust = (hip: P, knee: P) =>
  side([17, 52], [27, 60], [36, 68], [hip[0] - 2, hip[1] - 4], hip, knee, [72, 90], { load: [hip[0], hip[1] - 6] });
const hanging = (knee: P, ankle: P) =>
  side([54, 23], [48, 31], [49, 18], [50, 5], [48, 58], knee, ankle, { load: ankle });

export const ARTS: Record<string, Art> = {
  jump: {
    anchor: [20, 92],
    scene: [[62, 74, 88, 74], [65, 74, 65, 92], [85, 74, 85, 92]],
    start: side([38, 37], [32, 48], [22, 58], [16, 66], [24, 70], [44, 74], [34, 91]),
    end: side([72, 14], [68, 26], [77, 32], [86, 26], [66, 49], [80, 54], [74, 72]),
  },
  throw: { anchor: [10, 40], start: standing([40, 40], [59, 36]), end: standing([63, 32], [80, 28]) },
  pushup: {
    anchor: [50, 92],
    start: side([79, 69], [70, 74], [61, 79], [72, 92], [46, 81], [29, 86], [12, 91]),
    end: side([77, 52], [69, 59], [71, 72], [73, 86], [46, 73], [29, 82], [12, 91]),
  },
  ropes: {
    anchor: [96, 90],
    start: side([51, 23], [46, 35], [55, 43], [68, 35], [40, 61], [55, 72], [46, 91]),
    end: side([51, 23], [46, 35], [53, 48], [66, 59], [40, 61], [55, 72], [46, 91]),
  },
  swing: {
    anchor: [8, 90],
    start: side([70, 38], [60, 45], [50, 56], [42, 66], [38, 57], [52, 71], [46, 91]),
    end: side([49, 15], [47, 27], [60, 32], [74, 32], [48, 54], [50, 72], [49, 91]),
  },
  carry: {
    anchor: [8, 90],
    start: side([50, 15], [49, 27], [50, 42], [52, 57], [49, 54], [58, 71], [66, 90], { leg2: [[49, 54], [44, 72], [34, 88]] }),
    end: side([50, 15], [49, 27], [50, 42], [52, 57], [49, 54], [50, 72], [50, 91], { leg2: [[49, 54], [55, 70], [46, 82]] }),
  },
  thruster: {
    anchor: [20, 92],
    start: side([58, 33], [52, 44], [58, 56], [57, 42], [36, 70], [60, 70], [50, 91]),
    end: side([44, 17], [48, 28], [55, 16], [55, 2], [48, 55], [50, 73], [49, 91]),
  },
  squat: {
    anchor: [20, 92],
    start: side([52, 14], [50, 26], [44, 37], [46, 27], [48, 54], [52, 72], [50, 91], { load: [46, 26] }),
    end: side([58, 33], [52, 44], [44, 54], [48, 45], [36, 70], [60, 70], [50, 91], { load: [48, 43] }),
  },
  legpress: {
    anchor: [90, 90],
    scene: [[10, 44, 28, 78], [28, 78, 42, 78], [30, 78, 30, 92]],
    start: side([14, 39], [20, 50], [24, 64], [32, 72], [34, 72], [52, 55], [72, 40], { load: [74, 36] }),
    end: side([14, 39], [20, 50], [24, 64], [32, 72], [34, 72], [42, 44], [60, 55], { load: [62, 51] }),
  },
  kneeExt: { anchor: [62, 58], scene: seatBack, start: seatedLeg([62, 84]), end: seatedLeg([87, 55]) },
  curlSeated: { anchor: [62, 58], scene: seatBack, start: seatedLeg([86, 52]), end: seatedLeg([52, 82]) },
  curlLying: { anchor: [92, 90], scene: bench(20, 65, 68), start: lyingCurl([91, 62]), end: lyingCurl([68, 37]) },
  calfStand: {
    anchor: [20, 92],
    scene: [[54, 90, 72, 90]],
    start: side([50, 15], [48, 27], [43, 38], [45, 29], [48, 54], [49, 71], [48, 89], { load: [45, 27] }),
    end: side([51, 8], [49, 20], [44, 31], [46, 22], [49, 47], [51, 64], [51, 80], { load: [46, 20] }),
  },
  calfSeat: {
    anchor: [20, 70],
    scene: [[20, 64, 40, 64], [30, 64, 30, 92], [56, 89, 74, 89]],
    start: side([32, 22], [32, 34], [42, 48], [52, 58], [32, 60], [56, 61], [55, 86], { load: [53, 55] }),
    end: side([32, 22], [32, 34], [42, 45], [53, 52], [32, 60], [57, 52], [58, 77], { load: [54, 46] }),
  },
  crunch: {
    anchor: [74, 4],
    start: side([47, 28], [44, 40], [56, 42], [54, 29], [42, 66], [46, 89], [26, 89]),
    end: side([72, 62], [62, 55], [66, 74], [75, 66], [42, 66], [46, 89], [26, 89]),
  },
  ohp: {
    anchor: [26, 62],
    scene: [[37, 38, 39, 69], [39, 69, 58, 69], [48, 69, 48, 92]],
    start: side([48, 24], [46, 37], [57, 47], [56, 31], [46, 64], [68, 65], [68, 91]),
    end: side([44, 24], [46, 37], [53, 22], [53, 6], [46, 64], [68, 65], [68, 91]),
  },
  incline: {
    anchor: [14, 78],
    scene: [[22, 46, 55, 75], [55, 75, 68, 75], [48, 70, 48, 92]],
    start: side([26, 38], [35, 49], [49, 60], [48, 43], [58, 70], [77, 62], [80, 91]),
    end: side([26, 38], [35, 49], [42, 33], [48, 18], [58, 70], [77, 62], [80, 91]),
  },
  chest: {
    anchor: [20, 30],
    scene: [[27, 36, 29, 70], [29, 70, 48, 70], [38, 70, 38, 92]],
    start: side([37, 26], [36, 39], [27, 52], [47, 46], [36, 66], [58, 67], [58, 91]),
    end: side([37, 26], [36, 39], [56, 44], [75, 42], [36, 66], [58, 67], [58, 91]),
  },
  lateral: { anchor: [8, 90], front: true, start: front([66, 43], [68, 57]), end: front([76, 31], [91, 30]) },
  rearFly: { anchor: [50, 4], front: true, start: front([60, 42], [52, 45]), end: front([76, 33], [91, 31]) },
  triOver: {
    anchor: [10, 82],
    start: side([55, 27], [50, 35], [49, 19], [37, 30], [49, 61], [51, 76], [50, 91]),
    end: side([55, 27], [50, 35], [49, 19], [51, 4], [49, 61], [51, 76], [50, 91]),
  },
  triDown: { anchor: [72, 4], start: standing([51, 43], [66, 37]), end: standing([51, 43], [56, 60]) },
  curl: { anchor: [82, 90], start: standing([50, 44], [53, 60]), end: standing([50, 44], [61, 32]) },
  curlIncline: {
    anchor: [80, 90],
    scene: [[24, 34, 50, 71], [50, 71, 64, 71], [46, 68, 46, 92]],
    start: side([29, 27], [37, 37], [37, 55], [39, 71], [53, 66], [73, 62], [76, 91]),
    end: side([29, 27], [37, 37], [38, 55], [54, 47], [53, 66], [73, 62], [76, 91]),
  },
  vpull: {
    anchor: [58, 2],
    scene: [[36, 72, 56, 72], [46, 72, 46, 92]],
    start: side([43, 29], [45, 41], [52, 24], [57, 8], [46, 68], [66, 68], [66, 91]),
    end: side([43, 29], [45, 41], [38, 56], [53, 40], [46, 68], [66, 68], [66, 91]),
  },
  pullup: {
    anchor: [50, 98],
    scene: [[30, 6, 70, 6]],
    start: side([45, 25], [46, 34], [51, 20], [50, 6], [46, 60], [48, 76], [36, 84]),
    end: side([40, 11], [40, 22], [56, 24], [50, 6], [40, 48], [44, 64], [32, 72]),
  },
  row: {
    anchor: [90, 80],
    scene: [[60, 40, 43, 66], [50, 58, 58, 92]],
    start: side([58, 23], [52, 34], [62, 49], [68, 66], [34, 62], [38, 76], [32, 91]),
    end: side([58, 23], [52, 34], [36, 40], [52, 52], [34, 62], [38, 76], [32, 91]),
  },
  rowSeated: {
    anchor: [94, 56],
    scene: [[20, 76, 42, 76], [30, 76, 30, 92], [74, 62, 74, 86]],
    start: side([35, 29], [34, 42], [50, 50], [66, 52], [30, 71], [52, 60], [70, 74]),
    end: side([35, 29], [34, 42], [21, 57], [40, 56], [30, 71], [52, 60], [70, 74]),
  },
  rowBent: {
    anchor: [80, 92],
    start: side([73, 35], [63, 41], [63, 55], [63, 69], [36, 52], [46, 70], [40, 91]),
    end: side([73, 35], [63, 41], [47, 37], [57, 53], [36, 52], [46, 70], [40, 91]),
  },
  facePull: { anchor: [95, 22], start: standing([63, 33], [78, 28]), end: standing([30, 27], [47, 19]) },
  legRaise: { anchor: [92, 90], scene: [[34, 5, 66, 5]], start: hanging([49, 74], [50, 90]), end: hanging([67, 52], [86, 50]) },
  rdl: {
    anchor: [8, 90],
    start: side([50, 15], [49, 27], [50, 43], [52, 58], [48, 54], [50, 72], [49, 91]),
    end: side([76, 45], [66, 50], [64, 63], [62, 76], [37, 57], [48, 73], [46, 91]),
  },
  thrust: { anchor: [50, 94], scene: bench(6, 63, 28), start: hipThrust([46, 80], [66, 63]), end: hipThrust([50, 61], [72, 62]) },
  split: {
    anchor: [90, 92],
    scene: bench(6, 72, 28),
    start: side([53, 12], [52, 24], [52, 38], [53, 52], [50, 50], [62, 69], [64, 91], { leg2: [[50, 50], [40, 68], [20, 70]] }),
    end: side([56, 29], [52, 40], [52, 55], [53, 69], [46, 66], [66, 68], [64, 91], { leg2: [[46, 66], [38, 87], [20, 71]] }),
  },
  rollout: {
    anchor: [96, 20],
    wheel: true,
    start: side([66, 55], [56, 59], [59, 72], [61, 85], [36, 66], [30, 89], [10, 87]),
    end: side([79, 73], [69, 74], [80, 80], [91, 85], [46, 75], [30, 89], [10, 87]),
  },
};
