import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    // 按category统计全服成就分布
    const categoryDist = await query(`
      SELECT category, COUNT(*) as count
      FROM achievements
      WHERE consumed_at IS NULL AND is_virus = false
      GROUP BY category
      ORDER BY count DESC
    `);

    // 按rarity统计
    const rarityDist = await query(`
      SELECT rarity, COUNT(*) as count
      FROM achievements
      WHERE consumed_at IS NULL AND is_virus = false
      GROUP BY rarity
    `);

    // 最近的UR成就（用于巨幕轮播）
    const recentUR = await query(`
      SELECT a.id, a.name, a.category, a.created_at, s.nickname
      FROM achievements a
      JOIN sessions s ON a.session_id = s.id
      WHERE a.rarity = 'UR' AND a.is_virus = false
      ORDER BY a.created_at DESC
      LIMIT 20
    `);

    // 全服总成就数
    const totalResult = await query(`
      SELECT COUNT(*) as total FROM achievements WHERE is_virus = false
    `);

    // 今日新增成就数
    const todayResult = await query(`
      SELECT COUNT(*) as today FROM achievements
      WHERE created_at >= CURRENT_DATE AND is_virus = false
    `);

    // 活跃用户数（7天内有锻造）
    const activeUsers = await query(`
      SELECT COUNT(DISTINCT session_id) as active
      FROM achievements
      WHERE created_at >= NOW() - INTERVAL '7 days'
    `);

    // 构建城市数据
    const categories = categoryDist.rows.map((r: any) => ({
      category: r.category,
      count: parseInt(r.count),
    }));

    const rarities: Record<string, number> = { R: 0, SR: 0, SSR: 0, UR: 0 };
    rarityDist.rows.forEach((r: any) => {
      rarities[r.rarity] = parseInt(r.count);
    });

    // 城市建筑计算
    const nmCount = categories.find((c: any) => c.category === "牛马系列")?.count || 0;
    const survivalCount = categories.find((c: any) => c.category === "生存系列")?.count || 0;
    const socialCount = categories.find((c: any) => c.category === "社交系列")?.count || 0;
    const disciplineCount = categories.find((c: any) => c.category === "自律系列")?.count || 0;
    const slackingCount = categories.find((c: any) => c.category === "摆烂系列")?.count || 0;

    return NextResponse.json({
      totalAchievements: parseInt(totalResult.rows[0].total),
      todayAchievements: parseInt(todayResult.rows[0].today),
      activeUsers: parseInt(activeUsers.rows[0].active),
      rarities,
      buildings: {
        slums: nmCount + survivalCount,        // 贫民窟霓虹灯数量
        socialDistrict: socialCount,            // 社交区
        disciplineTower: disciplineCount,       // 自律之塔
        slackerAlley: slackingCount,            // 摆烂巷
        corporateTower: rarities.UR,            // 荒坂塔（UR成就数决定高度）
      },
      billboard: recentUR.rows.map((r: any) => ({
        id: r.id,
        name: r.name,
        nickname: r.nickname,
        category: r.category,
        createdAt: r.created_at,
      })),
    });
  } catch (error: any) {
    console.error("City API error:", error);
    return NextResponse.json({ error: error.message || "城市数据获取失败" }, { status: 500 });
  }
}
