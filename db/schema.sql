-- 用户会话表
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  nickname TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 成就表
CREATE TABLE IF NOT EXISTS achievements (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id),
  input_text TEXT NOT NULL,
  rarity TEXT NOT NULL CHECK (rarity IN ('R', 'SR', 'SSR', 'UR')),
  name TEXT NOT NULL,
  comment TEXT NOT NULL,
  keywords TEXT,
  category TEXT,
  badge_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 每日签到表
CREATE TABLE IF NOT EXISTS daily_checkins (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id),
  checkin_date DATE NOT NULL,
  achievement_ids TEXT,
  claimed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, checkin_date)
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_achievements_session ON achievements(session_id);
CREATE INDEX IF NOT EXISTS idx_achievements_created ON achievements(created_at);
CREATE INDEX IF NOT EXISTS idx_daily_checkins_session ON daily_checkins(session_id);
