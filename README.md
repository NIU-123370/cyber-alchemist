# 赛博炼金术士 - Cyber Alchemist

一个赛博朋克风格的成就鉴定系统，将日常琐事转化为史诗成就。

## 功能特点

- 🎮 **成就炼化** - 将日常小事鉴定为 R/SR/SSR/UR 级成就
- 🎭 **AI 人格** - OG-IX//遗忘者，毒舌军用AI的冷嘲热讽
- 🌆 **赛博朋克美学** - 霓虹灯、故障艺术、数据洪流
- 📊 **情绪轨迹** - 追踪你的情绪变化
- 🔥 **超频模式** - 高风险高回报的炼化方式
- 🌙 **暗网时间** - 凌晨2-4点的神秘加成
- ⚔️ **挑战赛** - 与其他玩家比拼成就
- 🧬 **义体系统** - 装备成就获得加成
- 📰 **夜城日报** - AI 生成的每日新闻

## 技术栈

- **前端**: Next.js 14, React, Tailwind CSS, Framer Motion
- **后端**: Next.js API Routes
- **数据库**: PostgreSQL
- **AI**: 智谱AI GLM-4.7-Flash

## 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/yourusername/cyber-alchemist.git
cd cyber-alchemist
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 为 `.env.local`，填入你的配置：

```bash
cp .env.example .env.local
```

需要配置：
- `ARK_API_KEY` - 智谱AI API密钥
- `ARK_MODEL` - AI模型名称
- `ARK_BASE_URL` - API基础URL
- `DATABASE_URL` - PostgreSQL连接字符串

### 4. 初始化数据库

```bash
psql -U postgres -f scripts/init.sql
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 开始炼化！

## 项目结构

```
├── src/
│   ├── app/              # Next.js App Router
│   ├── components/       # React 组件
│   ├── domain/           # 领域模型和接口
│   ├── application/      # 用例层
│   ├── infrastructure/   # 基础设施层
│   └── lib/              # 工具函数
├── public/               # 静态资源
├── scripts/              # 数据库脚本
└── docs/                 # 文档
```

## 许可证

MIT License
