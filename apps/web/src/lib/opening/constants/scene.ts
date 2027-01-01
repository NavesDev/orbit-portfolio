/** The head's 3D scene: what it is lit by, how it is framed and how far it moves. */

export const MODEL_URL = '/models/head.glb.gz';
export const MODEL_ENCODING = 'gzip';
export const MODEL_SCALE = 1.5;
export const MODEL_DROP = -0.1;

export const FIELD_OF_VIEW = 26;
export const CAMERA_DISTANCE = 11.4;
export const NEAREST = 0.1;
export const FARTHEST = 50;
export const MAX_PIXEL_RATIO = 2;

export const EXPOSURE = 1.05;
export const ROOM_BLUR = 0.03;
export const ROOM_LIGHT = 0.75;
export const KEY_LIGHT = { colour: '#ffffff', strength: 1.6, from: [-3, 5, 5] } as const;
export const RIM_LIGHT = { colour: '#a9c8ff', strength: 1.4, from: [4, 1, -3] } as const;

/** The names of the parts that move, as the model spells them. */
export const LASHES = 'cilio';
export const BROWS = 'sobrancelha';
export const WINKING_BROW = '_E';

export const LID_ANGLE = 1;
export const WINKING_BROW_DROP = -0.055;
export const OTHER_BROW_RISE = 0.04;

export const NOD_TILT = -0.17;
export const NOD_PITCH = 0.06;
/** How much of the gaze stays while the head nods at the visitor. */
export const NOD_GAZE = 0.25;
export const GAZE_YAW = 0.5;
export const GAZE_PITCH = 0.25;

export const FLOAT_RATE = 2.1;
export const FLOAT_HEIGHT = 0.05;
export const SWAY_RATE = 1.05;
export const SWAY_ANGLE = 0.03;
