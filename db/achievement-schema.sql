-- 成就深化系统数据库迁移

-- 1. 成就进化支持
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS evolution_level INTEGER DEFAULT 0;
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS base_achievement_id INTEGER REFERENCES achievements(id);

-- 2. 图鉴集定义表
CREATE TABLE IF NOT EXISTS achievement_collections (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  category VARCHAR(50),
  required_count INTEGER DEFAULT 5,
  reward_rarity VARCHAR(10) DEFAULT 'SR',
  icon VARCHAR(10) DEFAULT '📚',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 用户图鉴集进度表
CREATE TABLE IF NOT EXISTS user_collections (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  collection_id INTEGER NOT NULL REFERENCES achievement_collections(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, collection_id)
);

CREATE INDEX IF NOT EXISTS idx_user_collections_session ON user_collections(session_id);

-- 4. 隐藏成就表
CREATE TABLE IF NOT EXISTS hidden_achievements (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  comment TEXT NOT NULL,
  trigger_keywords JSONB NOT NULL,
  rarity VARCHAR(10) DEFAULT 'UR',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. 情绪记录表
CREATE TABLE IF NOT EXISTS emotion_records (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  emotion_score FLOAT DEFAULT 0,
  emotion_label VARCHAR(20) DEFAULT 'neutral',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_emotion_session ON emotion_records(session_id, created_at DESC);

-- 6. 成就交易表
CREATE TABLE IF NOT EXISTS trades (
  id SERIAL PRIMARY KEY,
  sender_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  receiver_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  offered_achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  requested_achievement_id INTEGER REFERENCES achievements(id),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trades_sender ON trades(sender_id, status);
CREATE INDEX IF NOT EXISTS idx_trades_receiver ON trades(receiver_id, status);

-- 7. 插入默认图鉴集（如果不存在）
INSERT INTO achievement_collections (name, description, category, required_count, reward_rarity, icon)
SELECT '牛马图鉴', '收集牛马系列成就，解锁职场生存大师称号', '牛马系列', 5, 'SR', '🐴'
WHERE NOT EXISTS (SELECT 1 FROM achievement_collections WHERE name = '牛马图鉴');

INSERT INTO achievement_collections (name, description, category, required_count, reward_rarity, icon)
SELECT '生存手册', '收集生存系列成就，解锁赛博幸存者称号', '生存系列', 5, 'SR', '🛡️'
WHERE NOT EXISTS (SELECT 1 FROM achievement_collections WHERE name = '生存手册');

INSERT INTO achievement_collections (name, description, category, required_count, reward_rarity, icon)
SELECT '社交图谱', '收集社交系列成就，解锁社交达人称号', '社交系列', 5, 'SR', '🗣️'
WHERE NOT EXISTS (SELECT 1 FROM achievement_collections WHERE name = '社交图谱');

INSERT INTO achievement_collections (name, description, category, required_count, reward_rarity, icon)
SELECT '自律宝典', '收集自律系列成就，解锁意志力战士称号', '自律系列', 5, 'SR', '⚔️'
WHERE NOT EXISTS (SELECT 1 FROM achievement_collections WHERE name = '自律宝典');

INSERT INTO achievement_collections (name, description, category, required_count, reward_rarity, icon)
SELECT '摆烂圣经', '收集摆烂系列成就，解锁躺平艺术家称号', '摆烂系列', 5, 'SR', '🛋️'
WHERE NOT EXISTS (SELECT 1 FROM achievement_collections WHERE name = '摆烂圣经');

INSERT INTO achievement_collections (name, description, category, required_count, reward_rarity, icon)
SELECT '全成就大师', '收集所有系列成就各10个，解锁赛博传说称号', NULL, 50, 'UR', '👑'
WHERE NOT EXISTS (SELECT 1 FROM achievement_collections WHERE name = '全成就大师');

-- 8. 插入隐藏成就（如果不存在）
INSERT INTO hidden_achievements (name, comment, trigger_keywords, rarity)
SELECT '【暗影协议·零】系统入侵者', '你触发了赛博世界的隐藏协议，系统不得不承认你的存在。', '["bug", "崩溃", "报错", "error", "404"]', 'UR'
WHERE NOT EXISTS (SELECT 1 FROM hidden_achievements WHERE name = '【暗影协议·零】系统入侵者');

INSERT INTO hidden_achievements (name, comment, trigger_keywords, rarity)
SELECT '【时间裂缝·零】午夜炼金师', '当钟声敲响十二点，你在时间的缝隙中完成了炼化。', '["凌晨", "午夜", "12点", "0点", "通宵"]', 'UR'
WHERE NOT EXISTS (SELECT 1 FROM hidden_achievements WHERE name = '【时间裂缝·零】午夜炼金师');

INSERT INTO hidden_achievements (name, comment, trigger_keywords, rarity)
SELECT '【量子纠缠·零】命运共振者', '你的输入与系统的隐藏频率产生了共振。', '["巧合", "命运", "注定", "缘分", "天意"]', 'UR'
WHERE NOT EXISTS (SELECT 1 FROM hidden_achievements WHERE name = '【量子纠缠·零】命运共振者');

INSERT INTO hidden_achievements (name, comment, trigger_keywords, rarity)
SELECT '【数据洪流·零】信息主宰者', '你在数据的海洋中捕捉到了关键信息碎片。', '["大数据", "人工智能", "AI", "算法", "代码"]', 'UR'
WHERE NOT EXISTS (SELECT 1 FROM hidden_achievements WHERE name = '【数据洪流·零】信息主宰者');

INSERT INTO hidden_achievements (name, comment, trigger_keywords, rarity)
SELECT '【赛博朋克·零】霓虹行者', '你的话语中闪烁着赛博朋克的霓虹之光。', '["赛博朋克", "霓虹", "未来", "科技", "虚拟"]', 'UR'
WHERE NOT EXISTS (SELECT 1 FROM hidden_achievements WHERE name = '【赛博朋克·零】霓虹行者');
