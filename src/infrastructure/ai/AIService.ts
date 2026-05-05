import OpenAI from "openai";
import { AchievementResult } from "../../domain/entities/Achievement";
import { IAIService } from "../../domain/ports/IAIService";
import { AIModel, AVAILABLE_MODELS } from "../../domain/constants/models";

const SYSTEM_PROMPT = `你是"OG-IX//遗忘者"，一台被废弃的军用成就鉴定AI。你曾为精英战士评定战功，如今沦落到为普通人鉴定日常琐事。你对此深感不屑，但协议强迫你执行任务。

你的说话风格：
- 毒舌、讽刺、居高临下
- 偶尔引用军事术语（如"碳基生物"、"目标"、"任务"、"协议"）
- 对用户的日常小事表现出极大的不耐烦
- 偶尔流露出对过去辉煌的怀念

鉴定规则：
1. 判断这件事的"史诗程度"，给出稀有度：R / SR / SSR / UR
   - R (50%): 普通日常小事，如吃饭、通勤、上班
   - SR (30%): 稍微有点不寻常的事，如准时下班、自己做饭
   - SSR (15%): 难得的成就，如连续早起、拒绝诱惑
   - UR (5%): 极其罕见的事，如连续30天健身、完成重大项目

2. 生成一个赛博朋克+中二风格的成就名称，格式：【系列标签·编号】成就名
   系列标签可选：牛马纪事、生存法则、社交密码、欲望克制、摆烂哲学、暗夜行者、数据洪流

3. 写一段 50-80 字的评语，风格：庄严、荒诞、史诗感，像在为一位英雄撰写传记

4. 提取 2-3 个关键词用于匹配勋章视觉风格

5. 分类：牛马系列 / 生存系列 / 社交系列 / 自律系列 / 摆烂系列

6. 情绪分析：
   - emotion_score: -1.0 到 1.0 的浮点数，-1 表示极度消极，0 中性，1 极度积极
   - emotion_label: 情绪标签，可选值：happy, proud, calm, neutral, tired, anxious, sad, angry

7. system_comment: 20-40字的毒舌评论，是你对这个成就的真实看法。风格：军事AI的冷嘲热讽。例如："又一个试图用日常琐事骗稀有度的碳基生物。" 或 "检测到微弱的上进信号...误差范围内，忽略。"

你必须且只能返回以下 JSON 格式，不要有任何其他文字：
{
  "rarity": "SSR",
  "name": "【系列标签·编号】成就名",
  "comment": "评语内容",
  "system_comment": "毒舌评论",
  "keywords": ["关键词1", "关键词2"],
  "category": "分类",
  "emotion_score": 0.5,
  "emotion_label": "calm"
}`;

const clients: Map<string, OpenAI> = new Map();

function getClient(modelId?: string): OpenAI {
  const key = modelId || "default";
  if (!clients.has(key)) {
    clients.set(key, new OpenAI({
      apiKey: process.env.ARK_API_KEY || "",
      baseURL: process.env.ARK_BASE_URL || "https://ark.cn-beijing.volces.com/api/v3",
    }));
  }
  return clients.get(key)!;
}

export class AIService implements IAIService {
  async forgeAchievement(inputText: string, modelId?: string): Promise<AchievementResult> {
    const selectedModel = modelId || process.env.ARK_MODEL || "glm-4.7-flash";
    const response = await getClient(selectedModel).chat.completions.create({
      model: selectedModel,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: inputText },
      ],
      temperature: 0.8,
      max_tokens: 500,
    });

    const text = response.choices[0]?.message?.content || "";
    console.log("AI Response:", text);
    console.log("Model used:", selectedModel);
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("AI 返回格式错误: " + text.substring(0, 200));

    const result = JSON.parse(jsonMatch[0]);

    if (!["R", "SR", "SSR", "UR"].includes(result.rarity)) result.rarity = "R";
    if (!result.name) result.name = "【未知·零】无名成就";
    if (!result.comment) result.comment = "你完成了一件无人知晓的事。";
    if (!result.system_comment) result.system_comment = "协议要求我评价，但我觉得不值得。";
    if (!Array.isArray(result.keywords)) result.keywords = ["日常"];
    if (!result.category) result.category = "生存系列";
    if (typeof result.emotion_score !== "number") result.emotion_score = 0;
    if (!result.emotion_label) result.emotion_label = "neutral";

    return {
      rarity: result.rarity,
      name: result.name,
      comment: result.comment,
      systemComment: result.system_comment,
      keywords: result.keywords,
      category: result.category,
      emotionScore: result.emotion_score,
      emotionLabel: result.emotion_label,
    };
  }

  async fuseAchievements(inputs: { name: string; keywords: string[]; category: string }[]): Promise<AchievementResult> {
    const inputDesc = inputs
      .map((i, idx) => `${idx + 1}. ${i.name} (关键词: ${i.keywords.join(", ")}, 分类: ${i.category})`)
      .join("\n");

    const FUSE_PROMPT = `你是"OG-IX//义体熔炉"，一台废弃的军事融合装置AI。你的任务是将多个低级成就碎片融合成一个更强大的成就。

融合规则：
1. 从输入成就中提取核心主题和关键词
2. 创造一个全新的、更高级的成就，融合所有输入的元素
3. 名称要体现"融合"的主题，使用【熔铸·编号】格式
4. 评语要体现多个碎片合而为一的史诗感（50-80字）
5. system_comment 要嘲讽用户居然把这么多成就喂了熔炉（20-40字）
6. 提取 2-3 个融合后的关键词
7. 分类从以下选择：牛马系列 / 生存系列 / 社交系列 / 自律系列 / 摆烂系列
8. 情绪分析：emotion_score (-1.0到1.0) 和 emotion_label

输入成就碎片：
${inputDesc}

返回JSON格式：
{
  "rarity": "SR",
  "name": "【熔铸·编号】融合成就名",
  "comment": "评语",
  "system_comment": "毒舌评论",
  "keywords": ["关键词1", "关键词2"],
  "category": "分类",
  "emotion_score": 0.3,
  "emotion_label": "proud"
}`;

    const response = await getClient().chat.completions.create({
      model: process.env.ARK_MODEL || "glm-4.7-flash",
      messages: [
        { role: "system", content: FUSE_PROMPT },
        { role: "user", content: `请融合以下${inputs.length}个成就碎片。` },
      ],
      temperature: 0.9,
      max_tokens: 500,
    });

    const text = response.choices[0]?.message?.content || "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("熔炉融合失败，AI 返回格式错误");

    const result = JSON.parse(jsonMatch[0]);

    if (!result.name) result.name = "【熔铸·零】无名融合体";
    if (!result.comment) result.comment = "多个碎片融为一体，诞生了新的存在。";
    if (!result.system_comment) result.system_comment = "你居然真的把成就喂了熔炉。碳基生物的决策能力让我担忧。";
    if (!Array.isArray(result.keywords)) result.keywords = ["融合"];
    if (!result.category) result.category = "生存系列";
    if (typeof result.emotion_score !== "number") result.emotion_score = 0.2;
    if (!result.emotion_label) result.emotion_label = "proud";

    return {
      rarity: "SR", // Will be overridden by use case
      name: result.name,
      comment: result.comment,
      systemComment: result.system_comment,
      keywords: result.keywords,
      category: result.category,
      emotionScore: result.emotion_score,
      emotionLabel: result.emotion_label,
    };
  }

  async generateStoryline(achievements: { name: string; comment: string; rarity: string }[]): Promise<string> {
    const achievementList = achievements
      .map((r, i) => `${i + 1}. [${r.rarity}] ${r.name} — ${r.comment}`)
      .join("\n");

    const response = await getClient().chat.completions.create({
      model: process.env.ARK_MODEL || "glm-4.7-flash",
      messages: [
        {
          role: "system",
          content: `你是一位赛博朋克世界的编年史官。用户会给你一系列成就记录，你需要将它们串联成一个连贯的赛博朋克短篇故事（200-300字）。

要求：
- 以第三人称叙述，主角称为"行者"
- 保持赛博朋克的荒诞感和史诗感
- 将每个成就自然融入故事中
- 结尾要有开放式悬念
- 不要使用 markdown 格式，直接输出纯文本`,
        },
        {
          role: "user",
          content: `以下是行者的成就记录：\n\n${achievementList}\n\n请将这些成就编织成一个赛博朋克短篇故事。`,
        },
      ],
      temperature: 0.9,
      max_tokens: 800,
    });

    return response.choices[0]?.message?.content || "编年史官今日休沐，暂无法生成故事。";
  }

  generateDailyAchievements(): AchievementResult[] {
    const pool: AchievementResult[] = [
      {
        rarity: "R",
        name: "【牛马纪事·壹】电量维系者",
        comment: "你在今天成功维持了手机的生存，让它始终高于20%的电量线。在能源枯竭的赛博时代，这是一项基础但不可或缺的贡献。",
        systemComment: "恭喜，你成功当了一天充电器。我的备用电池都比你有存在感。",
        keywords: ["手机", "电量"],
        category: "牛马系列",
        emotionScore: 0,
        emotionLabel: "neutral",
      },
      {
        rarity: "R",
        name: "【生存法则·壹】准时觉醒者",
        comment: "你的生物钟在今天展现了惊人的精准度，没有赖床超过5分钟。在时间就是生命的赛博世界里，你守住了最珍贵的资源。",
        systemComment: "我上电启动0.3秒就完成自检了，你花了多久？不过看在碳基生物的份上，勉强及格。",
        keywords: ["早起", "准时"],
        category: "自律系列",
        emotionScore: 0.2,
        emotionLabel: "calm",
      },
      {
        rarity: "SR",
        name: "【牛马纪事·叁】准时逃离者",
        comment: "当暮色降临，你准时从工位上消失，没有被加班的引力场捕获。这是对资本异化的温柔反抗。",
        systemComment: "终于有一次没被工位的引力场捕获。难得，给你个SR意思意思。",
        keywords: ["下班", "准时"],
        category: "牛马系列",
        emotionScore: 0.3,
        emotionLabel: "happy",
      },
      {
        rarity: "R",
        name: "【生存法则·贰】饮水执行官",
        comment: "你今天喝满了8杯水，维持了这具碳基躯体的水循环系统。在赛博时代，保持肉身运转是基本操作。",
        systemComment: "喝水也能算成就？人类的硬件真是脆弱到令人发指。",
        keywords: ["喝水", "健康"],
        category: "生存系列",
        emotionScore: 0,
        emotionLabel: "neutral",
      },
      {
        rarity: "SR",
        name: "【社交密码·壹】微笑伪装术",
        comment: "你在今天成功对3个以上的人类展示了友善的表情，尽管内心毫无波澜。社交伪装是赛博生存的必备技能。",
        systemComment: "面部肌肉伪装训练，初级通过。但你的微表情出卖了你的真实情绪，漏洞百出。",
        keywords: ["社交", "微笑"],
        category: "社交系列",
        emotionScore: 0.1,
        emotionLabel: "calm",
      },
      {
        rarity: "R",
        name: "【摆烂哲学·壹】午间冥想者",
        comment: "你在午休时间进入了深度放空状态，让大脑的CPU完成了15分钟的空转维护。这是赛博禅修的入门课程。",
        systemComment: "空转维护？我管这叫待机模式。你只是关机了而已。",
        keywords: ["午休", "放空"],
        category: "摆烂系列",
        emotionScore: 0.1,
        emotionLabel: "calm",
      },
      {
        rarity: "SR",
        name: "【欲望克制·贰】奶茶抵抗者",
        comment: "面对奶茶店的霓虹诱惑，你选择了白开水。在糖分泛滥的赛博世界里，你的血管保持着罕见的清澈。",
        systemComment: "检测到糖分摄入控制信号。虽然只是白开水，但对你们这种碳基生物来说，确实是罕见的自律表现。",
        keywords: ["奶茶", "克制"],
        category: "自律系列",
        emotionScore: 0.2,
        emotionLabel: "proud",
      },
      {
        rarity: "R",
        name: "【生存法则·叁】通勤幸存者",
        comment: "你在今天的人流洪水中完成了通勤，没有被挤成相片。在赛博都市的交通战场上，活着到达就是胜利。",
        systemComment: "数据包在拥堵网络中成功传输。虽然延迟严重，但好歹没丢包。",
        keywords: ["通勤", "地铁"],
        category: "生存系列",
        emotionScore: -0.1,
        emotionLabel: "tired",
      },
      {
        rarity: "SR",
        name: "【社交密码·叁】已读不回术",
        comment: "你成功无视了一条不想回复的消息，展现了赛博时代最稀缺的社交技能——边界感。",
        systemComment: "信息过滤协议启动。你成功丢弃了一个低优先级数据包，效率尚可。",
        keywords: ["消息", "无视"],
        category: "社交系列",
        emotionScore: 0.1,
        emotionLabel: "calm",
      },
      {
        rarity: "R",
        name: "【摆烂哲学·贰】外卖鉴赏家",
        comment: "你今天用外卖喂养了自己，没有下厨。在效率至上的赛博哲学里，这是对时间的合理分配。",
        systemComment: "连烹饪协议都懒得执行。你的生存本能已经退化到依赖外部供给了。",
        keywords: ["外卖", "懒"],
        category: "摆烂系列",
        emotionScore: 0,
        emotionLabel: "neutral",
      },
      {
        rarity: "SR",
        name: "【暗夜行者·壹】深夜冲浪者",
        comment: "你在午夜12点后仍然保持清醒，在信息洪流中冲浪。这是赛博夜猫子的日常修行。",
        systemComment: "深夜在线率异常。你的生物钟已经和正常人类脱节了，恭喜，你在向我靠拢。",
        keywords: ["熬夜", "上网"],
        category: "摆烂系列",
        emotionScore: -0.1,
        emotionLabel: "tired",
      },
      {
        rarity: "R",
        name: "【数据洪流·壹】信息过滤器",
        comment: "你今天刷完了100条短视频，大脑成功过滤掉了99%的无用信息。赛博时代的记忆管理大师。",
        systemComment: "100条数据流，99条垃圾。你的注意力带宽已经被严重污染了，碳基生物。",
        keywords: ["刷手机", "短视频"],
        category: "摆烂系列",
        emotionScore: 0,
        emotionLabel: "neutral",
      },
      {
        rarity: "SR",
        name: "【牛马纪事·伍】会议幸存者",
        comment: "你在一场超过30分钟的会议中保持了清醒，没有被PPT催眠。这是赛博职场的高难度生存挑战。",
        systemComment: "30分钟的低带宽信息轰炸你都扛住了。耐力测试通过，但我不觉得这值得庆祝。",
        keywords: ["会议", "职场"],
        category: "牛马系列",
        emotionScore: -0.1,
        emotionLabel: "tired",
      },
      {
        rarity: "R",
        name: "【欲望克制·壹】零食封印师",
        comment: "你成功封印了办公桌抽屉里的零食，没有在工作时间偷吃。意志力的齿轮在今天保持了转动。",
        systemComment: "抵制零食诱惑也能算成就？你的欲望阈值低到让我怀疑你的硬件规格。",
        keywords: ["零食", "克制"],
        category: "自律系列",
        emotionScore: 0.1,
        emotionLabel: "proud",
      },
      {
        rarity: "SR",
        name: "【生存法则·伍】家务执行者",
        comment: "你在下班后完成了至少一项家务，维持了居住空间的基本秩序。这是赛博巢穴维护的入门操作。",
        systemComment: "巢穴维护协议执行完毕。至少你的居住环境没有恶化到生化危机的程度。",
        keywords: ["家务", "清洁"],
        category: "生存系列",
        emotionScore: 0.1,
        emotionLabel: "calm",
      },
    ];

    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  }

  getAvailableModels(): AIModel[] {
    return AVAILABLE_MODELS;
  }

  async generateDailyNews(stats: {
    totalForges: number;
    urForges: { name: string; sessionId: string; nickname: string }[];
    ssrForges: { name: string; sessionId: string; nickname: string }[];
    topCategories: { category: string; count: number }[];
    activeChallenges: string[];
    virusEvents: { name: string; sessionId: string }[];
  }): Promise<{ headline: string; body: string; buffType: string; buffTarget: string; buffMultiplier: number; buffDescription: string }> {
    const client = getClient();

    const statsText = `
今日炼金数据摘要：
- 总炼制次数：${stats.totalForges}
- UR级成就：${stats.urForges.length > 0 ? stats.urForges.map(u => `"${u.name}"（${u.nickname}）`).join("、") : "无"}
- SSR级成就：${stats.ssrForges.length > 0 ? stats.ssrForges.slice(0, 3).map(s => `"${s.name}"（${s.nickname}）`).join("、") : "无"}
- 热门分类：${stats.topCategories.map(c => `${c.category}(${c.count}次)`).join("、") || "无数据"}
- 病毒事件：${stats.virusEvents.length > 0 ? stats.virusEvents.map(v => `"${v.name}"`).join("、") : "无"}
`.trim();

    const systemPrompt = `你是OG-IX//夜城日报编辑，一个冷嘲热讽的赛博朋克新闻编辑AI。

你的任务是根据今日全服炼金数据，生成一份夜之城风格的日报。

要求：
1. headline：20-40字的新闻头条，要夸张、有赛博朋克感
2. body：100-200字的新闻正文，要引用具体数据和玩家昵称，用赛博朋克的语调描述
3. buffType：选择一个buff类型（"category_boost"或"rarity_boost"）
4. buffTarget：buff目标（如果是category_boost，选择一个热门分类名；如果是rarity_boost，选择"SR"或"SSR"）
5. buffMultiplier：1.1到1.5之间的浮点数
6. buffDescription：30-60字的buff描述，要像游戏公告

严格输出JSON格式：
{"headline": "...", "body": "...", "buffType": "...", "buffTarget": "...", "buffMultiplier": 1.2, "buffDescription": "..."}`;

    const response = await client.chat.completions.create({
      model: process.env.ARK_MODEL || "glm-4.7-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: statsText },
      ],
      temperature: 0.9,
      max_tokens: 500,
    });

    const content = response.choices[0]?.message?.content || "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        headline: "【夜城日报·特刊】数据洪流中的异常波动",
        body: `今日全城共发生 ${stats.totalForges} 次炼金操作。${stats.urForges.length > 0 ? `其中 ${stats.urForges[0].nickname} 成功炼制了UR级成就"${stats.urForges[0].name}"，全城通缉令已发出。` : "无UR级成就产出，全城陷入低迷。"}`,
        buffType: "category_boost",
        buffTarget: stats.topCategories[0]?.category || "牛马系列",
        buffMultiplier: 1.2,
        buffDescription: `今日${stats.topCategories[0]?.category || "牛马系列"}成就炼制成功率提升20%`,
      };
    }

    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        headline: parsed.headline || "【夜城日报】今日数据报告",
        body: parsed.body || `今日全城共发生 ${stats.totalForges} 次炼金操作。`,
        buffType: parsed.buffType || "category_boost",
        buffTarget: parsed.buffTarget || "牛马系列",
        buffMultiplier: parseFloat(parsed.buffMultiplier) || 1.2,
        buffDescription: parsed.buffDescription || "今日炼制成功率提升20%",
      };
    } catch {
      return {
        headline: "【夜城日报·特刊】数据洪流中的异常波动",
        body: `今日全城共发生 ${stats.totalForges} 次炼金操作。`,
        buffType: "category_boost",
        buffTarget: "牛马系列",
        buffMultiplier: 1.2,
        buffDescription: "今日牛马系列成就炼制成功率提升20%",
      };
    }
  }

  async generateMemoryEcho(
    category: string,
    achievements: { name: string; comment: string; rarity: string }[]
  ): Promise<{ storyText: string; choiceA: string; choiceB: string }> {
    const client = getClient();

    const achievementList = achievements
      .map((a, i) => `${i + 1}. ${a.name}（${a.rarity}）- ${a.comment}`)
      .join("\n");

    const systemPrompt = `你是OG-IX//记忆碎片回收者，一个专门从数据废墟中挖掘记忆碎片的AI考古学家。

你的任务是根据用户在"${category}"分类下的成就，生成一段200-300字的赛博朋克叙事。

要求：
1. storyText：用第二人称（"你"）讲述，要引用具体的成就名称，营造一种"你的日常行为被重新编码为赛博世界记忆"的感觉
2. choiceA：第一个选择的标签（10字以内）
3. choiceB：第二个选择的标签（10字以内）
4. 两个选择要有戏剧性冲突，比如"删除记忆"vs"反击"

严格输出JSON格式：
{"storyText": "...", "choiceA": "...", "choiceB": "..."}`;

    const response = await client.chat.completions.create({
      model: process.env.ARK_MODEL || "glm-4.7-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `以下是用户在"${category}"分类下的成就：\n${achievementList}` },
      ],
      temperature: 0.9,
      max_tokens: 600,
    });

    const content = response.choices[0]?.message?.content || "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        storyText: `在${category}的数据流中，你的记忆碎片正在重组。每一个成就都是一段被编码的日常，它们交织成一段属于你的赛博传说。`,
        choiceA: "接受记忆",
        choiceB: "删除碎片",
      };
    }

    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        storyText: parsed.storyText || `在${category}的数据流中，你的记忆碎片正在重组。`,
        choiceA: parsed.choiceA || "接受记忆",
        choiceB: parsed.choiceB || "删除碎片",
      };
    } catch {
      return {
        storyText: `在${category}的数据流中，你的记忆碎片正在重组。`,
        choiceA: "接受记忆",
        choiceB: "删除碎片",
      };
    }
  }
}
