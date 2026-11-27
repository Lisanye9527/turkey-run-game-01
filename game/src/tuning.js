// Gobble Dash — shared tuning numbers in one place so the feel of the run
// (speeds, gravity, distances) can be adjusted without hunting through logic.

export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 600;
export const GROUND_Y = 492; // top edge of the dirt track the turkey runs on

export const ESCAPE_DISTANCE = 1500; // metres to the cornfield gate = freedom
export const START_LIVES = 3;

export const TURKEY_X = 210; // the turkey stays near this screen x; the world scrolls
export const TURKEY_RADIUS = 26;

export const GRAVITY = 2100; // px per second squared
export const JUMP_VELOCITY = -880;
export const DOUBLE_JUMP_VELOCITY = -760;

export const BASE_SCROLL_SPEED = 265; // px per second at the start of a run
export const MAX_SCROLL_SPEED = 560;

export const FARMER_START_GAP = 150; // px behind the turkey when a run begins
export const FARMER_MIN_GAP = 64; // if the farmer closes to this, the turkey is caught
export const FARMER_MAX_GAP = 430;

export const COMBO_WINDOW_SECONDS = 2.6; // chain near-misses and corn before the combo fades
export const CORN_SCORE = 25;
export const NEAR_MISS_SCORE = 40;
