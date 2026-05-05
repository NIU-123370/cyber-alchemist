-- v4 Expansion: Signal Leaks, Quantum Channels, Market System

-- ============================================================
-- Scheme 9: 脑机接口跨时空漂流
-- ============================================================

-- 信号泄露（记忆截获）
CREATE TABLE IF NOT EXISTS signal_leaks (
  id SERIAL PRIMARY KEY,
  achievement_id INTEGER REFERENCES achievements(id),
  source_session_id TEXT REFERENCES sessions(id),
  intercepted_by TEXT REFERENCES sessions(id),
  leak_score FLOAT DEFAULT 0.5, -- 信号强度 0-1
  decoded BOOLEAN DEFAULT FALSE,
  decoded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_signal_leaks_intercepted ON signal_leaks(intercepted_by, decoded);
CREATE INDEX IF NOT EXISTS idx_signal_leaks_source ON signal_leaks(source_session_id);

-- 量子纠缠频道
CREATE TABLE IF NOT EXISTS quantum_channels (
  id SERIAL PRIMARY KEY,
  session_a TEXT REFERENCES sessions(id),
  session_b TEXT REFERENCES sessions(id),
  matched_keywords JSONB, -- 匹配到的关键词
  expires_at TIMESTAMPTZ NOT NULL, -- 24小时后过期
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quantum_channels_session ON quantum_channels(session_a, session_b);
CREATE INDEX IF NOT EXISTS idx_quantum_channels_expires ON quantum_channels(expires_at);

-- 量子频道消息
CREATE TABLE IF NOT EXISTS quantum_messages (
  id SERIAL PRIMARY KEY,
  channel_id INTEGER REFERENCES quantum_channels(id) ON DELETE CASCADE,
  sender_id TEXT REFERENCES sessions(id),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quantum_messages_channel ON quantum_messages(channel_id, created_at);

-- ============================================================
-- Scheme 11: 黑市交易经济模拟
-- ============================================================

-- 市场趋势数据
CREATE TABLE IF NOT EXISTS market_trends (
  id SERIAL PRIMARY KEY,
  trend_date DATE NOT NULL,
  category VARCHAR(50) NOT NULL,
  achievement_count INTEGER DEFAULT 0,
  avg_rarity_weight FLOAT DEFAULT 1.0,
  price_multiplier FLOAT DEFAULT 1.0, -- 当前价格倍率
  UNIQUE(trend_date, category)
);

CREATE INDEX IF NOT EXISTS idx_market_trends_date ON market_trends(trend_date);

-- 成就重写记录
CREATE TABLE IF NOT EXISTS achievement_rewrites (
  id SERIAL PRIMARY KEY,
  original_achievement_id INTEGER REFERENCES achievements(id),
  rewritten_achievement_id INTEGER REFERENCES achievements(id),
  session_id TEXT REFERENCES sessions(id),
  intermediary_fee INTEGER DEFAULT 100, -- 中介费（情绪点数）
  created_at TIMESTAMPTZ DEFAULT NOW()
);
