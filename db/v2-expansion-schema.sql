-- v2 扩展功能数据库迁移
-- 包含：赛博精神病、义体熔炉、暗网悬赏
-- 执行顺序：在 schema.sql、achievement-schema.sql、social-schema.sql 之后执行

-- =============================================
-- 1. 成就表扩展（赛博精神病 + 义体熔炉）
-- =============================================
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS mutated BOOLEAN DEFAULT FALSE;
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS consumed_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS fused_from INTEGER[] DEFAULT NULL;

CREATE INDEX IF NOT EXISTS idx_achievements_consumed ON achievements(consumed_at) WHERE consumed_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_achievements_mutated ON achievements(mutated) WHERE mutated = TRUE;

-- =============================================
-- 2. 会话表扩展（义体熔炉冷却）
-- =============================================
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS last_furnace_at TIMESTAMPTZ DEFAULT NULL;

-- =============================================
-- 3. 赛博精神病状态表
-- =============================================
CREATE TABLE IF NOT EXISTS cyberpsychosis_state (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  psychosis_level INTEGER NOT NULL DEFAULT 0,
  consecutive_negative_days INTEGER NOT NULL DEFAULT 0,
  total_negative_inputs INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  last_check_date DATE,
  recovery_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id)
);

CREATE INDEX IF NOT EXISTS idx_cyberpsychosis_session ON cyberpsychosis_state(session_id);
CREATE INDEX IF NOT EXISTS idx_cyberpsychosis_active ON cyberpsychosis_state(is_active) WHERE is_active = TRUE;

-- =============================================
-- 4. 挑战投票表（暗网悬赏）
-- =============================================
CREATE TABLE IF NOT EXISTS challenge_votes (
  id SERIAL PRIMARY KEY,
  challenge_id INTEGER NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(challenge_id, session_id)
);

CREATE INDEX IF NOT EXISTS idx_challenge_votes_challenge ON challenge_votes(challenge_id);
CREATE INDEX IF NOT EXISTS idx_challenge_votes_session ON challenge_votes(session_id);

-- =============================================
-- 5. 暗网时段隐藏成就
-- =============================================
INSERT INTO hidden_achievements (name, comment, trigger_keywords, rarity)
SELECT '【深渊协议·零号】暗网潜行者', '你在暗网时间完成了炼化。数据流最为湍急，只有最疯狂的行者才会此时接入。', '["暗网","深夜","凌晨"]', 'SSR'
WHERE NOT EXISTS (SELECT 1 FROM hidden_achievements WHERE name = '【深渊协议·零号】暗网潜行者');

INSERT INTO hidden_achievements (name, comment, trigger_keywords, rarity)
SELECT '【虚空纪元·壹】午夜锻造师', '当城市沉睡，你仍在炼金炉前。暗网的低语中，隐藏着最珍贵的成就碎片。', '["熬夜","失眠","凌晨"]', 'UR'
WHERE NOT EXISTS (SELECT 1 FROM hidden_achievements WHERE name = '【虚空纪元·壹】午夜锻造师');
