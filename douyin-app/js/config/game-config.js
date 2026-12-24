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
  CODEX: 'CODEX',
  JUICE_LAB: 'JUICE_LAB',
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
  // Auto-finish thresholds (calibrated for 2x expanded maps)
  FINISH_MIN_PROGRESS: 0.72,
  FINISH_RADIUS: 3.4,
  OVERDRIVE_RATIO: 1.48,
  TRAIL_SAMPLE_DIST: 0.55,
  VIBRATE_STEP_DIST: 0.9,
  CAR_COLLISION_RADIUS: 1.05,
};

export const SCORING_CONFIG = {
  RESAMPLE_STEP: 0.9,
  FULL_TOLERANCE_RADIUS: 2.45,
  ZERO_TOLERANCE_RADIUS: 6.8,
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
  COIN_DRAW_COST: 160,
  DAILY_VIDEO_DRAW_LIMIT: 5,
  PASS_COIN_BASE: 35,
  STAR_COIN_BONUS: 18,
  FIRST_CLEAR_BONUS: 45,
  FAIL_COIN_BASE: 10,
  COIN_BURST_POOL: [30, 40, 50, 60, 70],
  TRIAL_DROP_CHANCE: 0.25,
  AD_DOUBLE_MULTIPLIER: 2.0, // Applies to base settlement only (does not stack multiplicatively with in-game 2x buff)
  CHECKIN_MAX_MAKEUP_PER_ROUND: 2, // Max rewarded-video makeups per 7-day personal cycle
  CHECKIN_REPEAT_ROUND_BONUS_DRAWS: 2, // Round 2+ full 7-day check-in grand reward: 2 free lottery pulls
  INTERSTITIAL_INTERVAL_GAMES: 4,
  INTERSTITIAL_GRACE_SECONDS: 180,
};

// 4-stage Lottery Onboarding & Long-Term Soft/Hard Pity State Machine:
// Stage 1 (draw #1): Warmup — high-value usable reward (200 coins / trial / utility item)
// Stage 2 (draws #2..4): Buildup — positive usable pool, builds pull anticipation
// Stage 3 (draw #5): Hook — guaranteed unowned SSR (prioritizing flagship vehicles / rainbow trail / flame vfx)
// Stage 4 (draw #6+): Normal 4.5% SSR pool + soft pity from 30 draws & hard pity at 40 draws (unowned SSR first)
export const LOTTERY_PITY_CONFIG = {
  ONBOARDING_WARMUP_DRAW: 1,
  ONBOARDING_HOOK_DRAW: 5,
  SOFT_PITY_START: 30,
  SOFT_PITY_STEP_WEIGHT: 5.5,
  HARD_PITY_MAX: 40,
};

export const SCORE_RANKS = [
  { min: 93, stars: 3, title: '车神级盲开', subtitle: '人车合一，闭眼封神', color: '#FFD700' },
  { min: 82, stars: 3, title: '人体陀螺仪', subtitle: '你的空间感开了挂吧', color: '#FF9F1C' },
  { min: 68, stars: 2, title: '弧度大师', subtitle: '大方向稳了，微操再磨一下', color: '#2EC4B6' },
  { min: 60, stars: 1, title: '抽象派画师', subtitle: '勉强过关，主打一个写意', color: '#72EFDD' },
  { min: 50, stars: 0, title: '灵魂抽象派', subtitle: '差一点就过关，再冲一把', color: '#FF758F' },
  { min: 0, stars: 0, title: '麦田怪圈制造机', subtitle: '外星人看了都直呼内行', color: '#FF4D6D' },
];
