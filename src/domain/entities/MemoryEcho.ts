export interface MemoryEcho {
  id: number;
  sessionId: string;
  category: string;
  storyText: string;
  choiceMade: string | null;
  rewardTitle: string | null;
  rewardBackground: string | null;
  createdAt: Date;
}

export interface MemoryEchoChoice {
  choiceId: string;
  label: string;
  rewardTitle: string;
  rewardBackground: string;
}

export const MEMORY_ECHO_CONFIG = {
  ACHIEVEMENTS_REQUIRED: 10,
  CHOICES: {
    delete_memory: {
      choiceId: "delete_memory",
      label: "删除记忆",
      rewardTitle: "记忆删除者",
      rewardBackground: "background: linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 50%, #0a0a0f 100%);",
    },
    fight_back: {
      choiceId: "fight_back",
      label: "反击",
      rewardTitle: "数据反抗军",
      rewardBackground: "background: linear-gradient(135deg, #0a0a0f 0%, #2e0a0a 50%, #0a0a0f 100%);",
    },
  } as Record<string, MemoryEchoChoice>,
};
