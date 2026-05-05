-- v3 扩展功能数据库迁移
-- 包含：义体槽位与进化链、AI日报、记忆回响、风险炼化与诅咒
-- 执行顺序：在 schema.sql、achievement-schema.sql、social-schema.sql、v2-expansion-schema.sql 之后执行

-- =============================================
-- 1. 义体槽位系统 (Feature 1: Cyberware Slots)
-- =============================================
CREATE TABLE IF NOT EXISTS cyberware_slots (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  slot_name VARCHAR(20) NOT NULL CHECK (slot_name IN ('brain', 'eyes', 'heart', 'spine', 'arms')),
  equipped_achievement_id INTEGER REFERENCES achievements(id) ON DELETE SET NULL,
  equipped_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, slot_name)
);

CREATE INDEX IF NOT EXISTS idx_cyberware_session ON cyberware_slots(session_id);

-- 套装效果定义
CREATE TABLE IF NOT EXISTS set_bonuses (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  required_slots JSONB NOT NULL,
  required_categories JSONB NOT NULL,
  min_achievements INTEGER DEFAULT 2,
  glow_effect VARCHAR(20) DEFAULT 'glow-ssr',
  bonus_rarity VARCHAR(10) DEFAULT 'SSR',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 用户激活的套装效果
CREATE TABLE IF NOT EXISTS user_set_bonuses (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  set_bonus_id INTEGER NOT NULL REFERENCES set_bonuses(id) ON DELETE CASCADE,
  activated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, set_bonus_id)
);

-- 进化连续锻造追踪
CREATE TABLE IF NOT EXISTS evolution_streaks (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  category VARCHAR(50) NOT NULL,
  consecutive_days INTEGER NOT NULL DEFAULT 1,
  last_forge_date DATE NOT NULL,
  evolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, category)
);

CREATE INDEX IF NOT EXISTS idx_evolution_session ON evolution_streaks(session_id);

-- =============================================
-- 2. AI 每日新闻报 (Feature 2: Daily Newspaper)
-- =============================================
CREATE TABLE IF NOT EXISTS daily_news (
  id SERIAL PRIMARY KEY,
  news_date DATE NOT NULL UNIQUE,
  headline VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  featured_session_id TEXT REFERENCES sessions(id) ON DELETE SET NULL,
  featured_achievement_id INTEGER REFERENCES achievements(id) ON DELETE SET NULL,
  buff_type VARCHAR(50),
  buff_target VARCHAR(100),
  buff_multiplier FLOAT DEFAULT 1.0,
  buff_description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_daily_news_date ON daily_news(news_date DESC);

-- =============================================
-- 3. 记忆回响 (Feature 3: Memory Echo)
-- =============================================
CREATE TABLE IF NOT EXISTS memory_echoes (
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  category VARCHAR(50) NOT NULL,
  story_text TEXT NOT NULL,
  choice_made VARCHAR(50),
  reward_title VARCHAR(100),
  reward_background TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_memory_echoes_session ON memory_echoes(session_id);

-- 用户自定义称号和背景（记忆回响奖励）
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS custom_title VARCHAR(100) DEFAULT NULL;
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS custom_background TEXT DEFAULT NULL;

-- =============================================
-- 4. 风险炼化与诅咒 (Feature 4: Risk Forging & Curse)
-- =============================================
-- 成就病毒字段
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS is_virus BOOLEAN DEFAULT FALSE;
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS curse_effect TEXT DEFAULT NULL;

-- 用户诅咒状态
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS active_curse TEXT DEFAULT NULL;
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS curse_remaining_forges INTEGER DEFAULT 0;

-- 病毒成就追踪
CREATE TABLE IF NOT EXISTS virus_achievements (
  id SERIAL PRIMARY KEY,
  achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  curse_text TEXT NOT NULL,
  curse_duration INTEGER NOT NULL DEFAULT 3,
  cured BOOLEAN DEFAULT FALSE,
  cured_by_session_id TEXT REFERENCES sessions(id) ON DELETE SET NULL,
  cured_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_virus_session ON virus_achievements(session_id, cured);

-- =============================================
-- 5. 套装效果种子数据
-- =============================================
INSERT INTO set_bonuses (name, description, required_slots, required_categories, min_achievements, glow_effect, bonus_rarity)
SELECT '自律之心', '脑与心皆为自律系列成就装备时，触发意志力共鸣',
  '{"brain": "自律系列", "heart": "自律系列"}', '["自律系列"]', 2, 'glow-ssr', 'SSR'
WHERE NOT EXISTS (SELECT 1 FROM set_bonuses WHERE name = '自律之心');

INSERT INTO set_bonuses (name, description, required_slots, required_categories, min_achievements, glow_effect, bonus_rarity)
SELECT '牛马之躯', '双臂与脊椎皆为牛马系列成就装备时，触发劳动共鸣',
  '{"arms": "牛马系列", "spine": "牛马系列"}', '["牛马系列"]', 2, 'glow-ssr', 'SSR'
WHERE NOT EXISTS (SELECT 1 FROM set_bonuses WHERE name = '牛马之躯');

INSERT INTO set_bonuses (name, description, required_slots, required_categories, min_achievements, glow_effect, bonus_rarity)
SELECT '社交之眼', '双眼与大脑皆为社交系列成就装备时，触发社交共鸣',
  '{"eyes": "社交系列", "brain": "社交系列"}', '["社交系列"]', 2, 'glow-ssr', 'SSR'
WHERE NOT EXISTS (SELECT 1 FROM set_bonuses WHERE name = '社交之眼');

INSERT INTO set_bonuses (name, description, required_slots, required_categories, min_achievements, glow_effect, bonus_rarity)
SELECT '全义体共鸣', '所有5个槽位均装备成就时，触发全身共鸣',
  '{"brain": "*", "eyes": "*", "heart": "*", "spine": "*", "arms": "*"}', '[]', 5, 'glow-ur', 'UR'
WHERE NOT EXISTS (SELECT 1 FROM set_bonuses WHERE name = '全义体共鸣');
