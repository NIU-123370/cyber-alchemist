import { Metadata } from "next";
import { achievementRepo } from "@/infrastructure/container";

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = Number(params.id);

  try {
    const achievement = await achievementRepo.findById(id);

    if (!achievement) {
      return {
        title: "成就不存在 | 赛博成就炼金器",
      };
    }

    const title = `${achievement.name} | 赛博成就炼金器`;
    const description = achievement.comment;
    const ogImageUrl = `/api/og/achievement/${id}`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: [
          {
            url: ogImageUrl,
            width: 900,
            height: 500,
            alt: achievement.name,
          },
        ],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [ogImageUrl],
      },
    };
  } catch {
    return {
      title: "成就详情 | 赛博成就炼金器",
    };
  }
}

export default function ResultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
