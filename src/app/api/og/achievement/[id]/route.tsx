import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { achievementRepo } from "@/infrastructure/container";

const rarityColors: Record<string, string> = {
  R: "#a8a29e",
  SR: "#94a3b8",
  SSR: "#f59e0b",
  UR: "#a855f7",
};

const rarityNames: Record<string, string> = {
  R: "青铜齿轮",
  SR: "白银机甲",
  SSR: "黄金圣器",
  UR: "赛博神谕",
};

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    const achievement = await achievementRepo.findById(id);

    if (!achievement) {
      return new Response("Not found", { status: 404 });
    }

    const color = rarityColors[achievement.rarity] || "#a8a29e";

    return new ImageResponse(
      (
        <div
          style={{
            background: "linear-gradient(135deg, #0a0a0f 0%, #12121a 100%)",
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "monospace",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 20,
              left: 20,
              fontSize: 14,
              color: "#52525b",
            }}
          >
            CYBER ACHIEVEMENT FORGE
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              padding: 40,
              border: `2px solid ${color}`,
              borderRadius: 16,
              background: "rgba(18, 18, 26, 0.8)",
              maxWidth: 800,
            }}
          >
            <div
              style={{
                fontSize: 18,
                color: color,
                fontWeight: "bold",
                letterSpacing: 4,
              }}
            >
              [{achievement.rarity}] {rarityNames[achievement.rarity]}
            </div>

            <div
              style={{
                fontSize: 32,
                fontWeight: "bold",
                color: "#e4e4e7",
                textAlign: "center",
                lineHeight: 1.4,
              }}
            >
              {achievement.name}
            </div>

            <div
              style={{
                fontSize: 16,
                color: "#a1a1aa",
                textAlign: "center",
                maxWidth: 600,
                lineHeight: 1.6,
              }}
            >
              {achievement.comment}
            </div>

            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 8,
              }}
            >
              {achievement.keywords.map((kw: string, i: number) => (
                <div
                  key={i}
                  style={{
                    fontSize: 12,
                    color: "#71717a",
                    border: "1px solid #27272a",
                    borderRadius: 4,
                    padding: "4px 8px",
                  }}
                >
                  #{kw}
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 20,
              right: 20,
              fontSize: 12,
              color: "#3f3f46",
            }}
          >
            #{String(achievement.id).padStart(6, "0")}
          </div>
        </div>
      ),
      {
        width: 900,
        height: 500,
      }
    );
  } catch (error: any) {
    console.error("OG image error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
