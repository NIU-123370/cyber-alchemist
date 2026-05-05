import { describe, it, expect } from "vitest";
import { generateDailyAchievements } from "@/lib/ai";

describe("generateDailyAchievements", () => {
  it("should return exactly 3 achievements", () => {
    const result = generateDailyAchievements();
    expect(result).toHaveLength(3);
  });

  it("should return achievements with valid rarity", () => {
    const result = generateDailyAchievements();
    result.forEach((a) => {
      expect(["R", "SR", "SSR", "UR"]).toContain(a.rarity);
    });
  });

  it("should return achievements with required fields", () => {
    const result = generateDailyAchievements();
    result.forEach((a) => {
      expect(a.name).toBeTruthy();
      expect(a.comment).toBeTruthy();
      expect(a.keywords).toBeInstanceOf(Array);
      expect(a.keywords.length).toBeGreaterThan(0);
      expect(a.category).toBeTruthy();
    });
  });

  it("should select from the preset pool", () => {
    const validNames = [
      "【牛马纪事·壹】电量维系者",
      "【生存法则·壹】准时觉醒者",
      "【牛马纪事·叁】准时逃离者",
      "【生存法则·贰】饮水执行官",
      "【社交密码·壹】微笑伪装术",
      "【摆烂哲学·壹】午间冥想者",
      "【欲望克制·贰】奶茶抵抗者",
      "【生存法则·叁】通勤幸存者",
      "【社交密码·叁】已读不回术",
      "【摆烂哲学·贰】外卖鉴赏家",
      "【暗夜行者·壹】深夜冲浪者",
      "【数据洪流·壹】信息过滤器",
      "【牛马纪事·伍】会议幸存者",
      "【欲望克制·壹】零食封印师",
      "【生存法则·伍】家务执行者",
    ];
    const result = generateDailyAchievements();
    result.forEach((a) => {
      expect(validNames).toContain(a.name);
    });
  });

  it("should return different results on multiple calls (probabilistic)", () => {
    const results = Array.from({ length: 10 }, () =>
      generateDailyAchievements().map((a) => a.name).join(",")
    );
    const unique = new Set(results);
    // With 15 choose 3 permutations, getting the same result 10 times is extremely unlikely
    expect(unique.size).toBeGreaterThan(1);
  });
});
