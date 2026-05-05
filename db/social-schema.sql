-- 社交功能数据库迁移
-- 在现有 schema 基础上扩展

-- 1. 扩展 sessions 表
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS avatar_seed VARCHAR(64);
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS bio TEXT DEFAULT '';

-- 2. 关注关系表
CREATE TABLE IF NOT EXISTS follows (
  follower_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  following_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id != following_id)
);

CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);

-- 3. 好友动态表
CREATE TABLE IF NOT EXISTS activity_feed (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_session ON activity_feed(session_id, created_at DESC);

-- 4. 挑战赛表
CREATE TABLE IF NOT EXISTS challenges (
  id SERIAL PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  theme_keywords JSONB DEFAULT '[]',
  bonus_rarity VARCHAR(10) DEFAULT 'SSR',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. 挑战参与记录表
CREATE TABLE IF NOT EXISTS challenge_entries (
  id SERIAL PRIMARY KEY,
  challenge_id INTEGER NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(challenge_id, session_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_challenge_entries ON challenge_entries(challenge_id, session_id);

-- 6. 排行榜缓存表
CREATE TABLE IF NOT EXISTS leaderboard_cache (
  session_id TEXT PRIMARY KEY REFERENCES sessions(id) ON DELETE CASCADE,
  nickname VARCHAR(50),
  total_achievements INTEGER DEFAULT 0,
  ur_count INTEGER DEFAULT 0,
  ssr_count INTEGER DEFAULT 0,
  sr_count INTEGER DEFAULT 0,
  r_count INTEGER DEFAULT 0,
  weighted_score FLOAT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_score ON leaderboard_cache(weighted_score DESC);

-- 7. 插入示例挑战赛数据
INSERT INTO challenges (title, description, theme_keywords, bonus_rarity, start_date, end_date, is_active)
VALUES (
  '职场生存周',
  '本周主题：职场相关成就双倍 SSR 概率！输入与工作、会议、加班、摸鱼相关的内容，自动升级为 SSR。',
  '["工作", "会议", "加班", "摸鱼", "上班", "下班", "职场", "工位", "PPT", "汇报"]',
  'SSR',
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '7 days',
  TRUE
) ON CONFLICT DO NOTHING;
