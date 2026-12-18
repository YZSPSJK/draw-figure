export const VIEWPORT = {
  GAME_RATIO: 1.0,
  TOUCH_RATIO: 0.0,
};

export const GAME_STATES = {
  PREVIEW: 'PREVIEW',
  TRANSITION_IN: 'TRANSITION_IN',
  PLAYING: 'PLAYING',
  TRANSITION_OUT: 'TRANSITION_OUT',
  RESULT: 'RESULT',
};

export const SCREENS = {
  HOME: 'HOME',
  LEVELS: 'LEVELS',
  GAME: 'GAME',
  LOTTERY: 'LOTTERY',
  SHOP: 'SHOP',
  CHECKIN: 'CHECKIN',
};

export const PHYSICS = {
  SPEED_NORMAL: 6.2,
  SPEED_FAST: 8.2,
  // Incremental swipe steering: radians per normalized screen-width swipe
  SWIPE_SENSITIVITY_NORMAL: 2.35,
  SWIPE_SENSITIVITY_FAST: 2.65,
  // Soft angular slew rate limits to keep steering silky and anti-twitch
  MAX_TURN_RATE_NORMAL: 2.15,
  MAX_TURN_RATE_FAST: 2.6,
  SWIPE_SMOOTHING: 14.0,
  // Auto-finish thresholds
  FINISH_MIN_PROGRESS: 0.72,
  FINISH_RADIUS: 2.2,
  OVERDRIVE_RATIO: 1.48,
  TRAIL_SAMPLE_DIST: 0.45,
  VIBRATE_STEP_DIST: 0.75,
};

export const SCORING_CONFIG = {
  RESAMPLE_STEP: 0.65,
  FULL_TOLERANCE_RADIUS: 1.65,
  ZERO_TOLERANCE_RADIUS: 4.6,
  WIDE_WHEEL_BONUS: 1.25,
  PEEK_PENALTY: 5,
  PEEK_DURATION: 1.3,
  DRONE_PEEK_DURATION: 2.0,
  GHOST_GUIDE_DURATION: 3.0,
  PASS_SCORE: 60,
  TWO_STAR_SCORE: 68,
  THREE_STAR_SCORE: 82,
};

export const ECONOMY_CONFIG = {
  INITIAL_COINS: 180,
  DAILY_FREE_DRAWS: 1,
  DAILY_COIN_DRAW_LIMIT: 5,
  COIN_DRAW_COST: 120,
  DAILY_VIDEO_DRAW_LIMIT: 5,
  PASS_COIN_BASE: 45,
  STAR_COIN_BONUS: 20,
  FIRST_CLEAR_BONUS: 50,
  TRIAL_DROP_CHANCE: 0.42,
  INTERSTITIAL_INTERVAL_GAMES: 4,
  INTERSTITIAL_GRACE_SECONDS: 180,
};

export const SCORE_RANKS = [
  { min: 93, stars: 3, title: '车神级盲开', subtitle: '人车合一，闭眼封神', color: '#FFD700' },
  { min: 82, stars: 3, title: '人体陀螺仪', subtitle: '你的空间感开了挂吧', color: '#FF9F1C' },
  { min: 68, stars: 2, title: '弧度大师', subtitle: '大方向稳了，微操再磨一下', color: '#2EC4B6' },
  { min: 60, stars: 1, title: '抽象派画师', subtitle: '勉强过关，主打一个写意', color: '#72EFDD' },
  { min: 50, stars: 0, title: '灵魂抽象派', subtitle: '差一点就过关，再冲一把', color: '#FF758F' },
  { min: 0, stars: 0, title: '麦田怪圈制造机', subtitle: '外星人看了都直呼内行', color: '#FF4D6D' },
];
