# 赛博炼金术士 - Cyber Alchemist

> 在赛博朋克的夜之城，每天的日常琐事都是一场史诗冒险。将你的生活炼化为成就，在霓虹灯下记录你的传说。

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![React](https://img.shields.io/badge/React-18-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-blue?logo=tailwindcss)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue?logo=postgresql)
![License](https://img.shields.io/badge/License-MIT-green)

---
![Uploading image.png…]()


## 功能特点

### 核心玩法

- **成就炼化** - 将日常小事鉴定为 R/SR/SSR/UR 级成就
- **AI 人格** - OG-IX//遗忘者，毒舌军用AI的冷嘲热讽
- **超频模式** - 高风险高回报，SSR/UR概率翻倍但可能产生赛博病毒
- **暗网时间** - 凌晨2-4点的神秘加成，UR概率提升

### 社交系统

- **量子频道** - 与其他玩家的成就产生量子纠缠，24小时内可对话
- **信号泄露** - 你的记忆可能被夜之城骇客截获
- **关注系统** - 关注其他玩家，查看他们的成就

### 养成系统

- **义体装备** - 装备成就到义体槽位，获得属性加成
- **图鉴收集** - 收集成就解锁图鉴集，获得稀有奖励
- **记忆回响** - 回顾过往成就，做出选择影响未来

### 经济系统

- **夜之城市场** - 成就分类价格实时波动
- **成就改写** - 花费代币重新鉴定成就
- **义体熔炉** - 将多个低级成就融合为高级成就

### 特色系统

- **赛博精神病** - 连续炼化可能导致精神崩溃
- **诅咒系统** - 超频失败可能感染赛博病毒
- **夜城日报** - AI生成的每日新闻，包含全服数据
- **情绪轨迹** - 追踪你的情绪变化趋势

---

## 技术架构

### 前端

- **Next.js 14** - App Router, Server Components
- **React 18** - Hooks, Suspense
- **Tailwind CSS** - 原子化CSS
- **Framer Motion** - 流畅动画
- **Zustand** - 状态管理

### 后端

- **Next.js API Routes** - RESTful API
- **PostgreSQL** - 关系型数据库
- **Drizzle ORM** - 类型安全的ORM

### AI

- **智谱AI GLM-4.7-Flash** - 自然语言处理
- **OpenAI SDK** - 兼容的API调用

### 项目结构

```
cyber-alchemist/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/                # API 路由
│   │   ├── challenge/          # 挑战赛页面
│   │   ├── city/               # 赛博城市
│   │   ├── collections/        # 图鉴集
│   │   ├── cyberware/          # 义体系统
│   │   ├── emotions/           # 情绪轨迹
│   │   ├── furnace/            # 义体熔炉
│   │   ├── gallery/            # 成就图鉴
│   │   ├── leaderboard/        # 排行榜
│   │   ├── market/             # 夜之城市场
│   │   ├── memory-echo/        # 记忆回响
│   │   ├── news/               # 夜城日报
│   │   ├── quantum/            # 量子频道
│   │   ├── social/             # 社交系统
│   │   ├── storyline/          # 故事线
│   │   └── trades/             # 交易市场
│   ├── components/             # React 组件
│   ├── domain/                 # 领域模型
│   │   ├── entities/           # 实体
│   │   ├── ports/              # 接口定义
│   │   └── value-objects/      # 值对象
│   ├── application/            # 用例层
│   ├── infrastructure/         # 基础设施
│   │   ├── ai/                 # AI 服务
│   │   ├── db/                 # 数据库仓库
│   │   └── container.ts        # 依赖注入
│   └── lib/                    # 工具函数
├── public/                     # 静态资源
├── db/                         # 数据库脚本
├── chrome-extension/           # 浏览器扩展
└── tests/                      # 测试文件
```

---

## 快速开始

### 环境要求

- Node.js 18+
- PostgreSQL 15+
- npm 或 yarn 或 pnpm

### 1. 克隆仓库

```bash
git clone https://github.com/NIU-123370/cyber-alchemist.git
cd cyber-alchemist
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 为 `.env.local`：

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入你的配置：

```env
# 智谱AI GLM API
ARK_API_KEY=your_api_key_here
ARK_MODEL=glm-4.7-flash
ARK_BASE_URL=https://open.bigmodel.cn/api/paas/v4

# PostgreSQL
DATABASE_URL=postgresql://postgres:password@localhost:5432/cyber_forge
```

### 4. 初始化数据库

创建数据库：

```bash
psql -U postgres -c "CREATE DATABASE cyber_forge;"
```

执行数据库脚本：

```bash
psql -U postgres -d cyber_forge -f db/schema.sql
psql -U postgres -d cyber_forge -f db/achievement-schema.sql
psql -U postgres -d cyber_forge -f db/social-schema.sql
psql -U postgres -d cyber_forge -f db/v2-expansion-schema.sql
psql -U postgres -d cyber_forge -f db/v3-expansion-schema.sql
psql -U postgres -d cyber_forge -f db/v4-expansion-schema.sql
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 开始炼化！

---

## API 文档

### 核心 API

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/forge` | POST | 炼化成就 |
| `/api/forge/:id` | GET | 获取成就详情 |
| `/api/gallery/:sessionId` | GET | 获取图鉴 |
| `/api/daily/:sessionId` | GET | 每日签到 |
| `/api/daily/:sessionId/claim` | POST | 领取签到奖励 |

### 社交 API

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/follow` | POST | 关注/取关 |
| `/api/follow/list` | GET | 关注列表 |
| `/api/quantum` | GET | 量子频道列表 |
| `/api/quantum/:channelId` | POST | 发送量子消息 |

### 经济 API

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/market` | GET | 市场行情 |
| `/api/trades/rewrite` | POST | 改写成就 |
| `/api/furnace` | POST | 熔炉融合 |

---

## 部署

### Vercel 部署

1. Fork 本仓库
2. 在 Vercel 导入项目
3. 配置环境变量
4. 部署完成

### Docker 部署

```bash
docker-compose up -d
```

---

## 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建你的分支 (`git checkout -b feature/AmazingFeature`)
3. 提交你的修改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开一个 Pull Request

---

## 更新日志

### v1.0.0 (2024-01-01)

- 初始版本发布
- 核心炼化系统
- AI 人格对话
- 赛博朋克 UI

---

## 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

---

## 联系方式

- GitHub: [@NIU-123370](https://github.com/NIU-123370)
- 项目链接: https://github.com/NIU-123370/cyber-alchemist
