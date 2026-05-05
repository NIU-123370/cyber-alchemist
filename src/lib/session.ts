import { nanoid } from "nanoid";

const SESSION_KEY = "cyber_forge_session_id";
const NICKNAME_KEY = "cyber_forge_nickname";

export function getSessionId(): string {
  if (typeof window === "undefined") return "";

  let sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = nanoid(21);
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}

export function getNickname(): string {
  if (typeof window === "undefined") return "";

  let nickname = localStorage.getItem(NICKNAME_KEY);
  if (!nickname) {
    const adjectives = [
      "赛博", "量子", "暗影", "霓虹", "钢铁",
      "幻影", "电磁", "脉冲", "虚空", "星尘",
    ];
    const nouns = [
      "行者", "锻造师", "观测者", "编码者", "游侠",
      "炼金师", "探索者", "守望者", "猎手", "旅人",
    ];
    nickname =
      adjectives[Math.floor(Math.random() * adjectives.length)] +
      nouns[Math.floor(Math.random() * nouns.length)];
    localStorage.setItem(NICKNAME_KEY, nickname);
  }
  return nickname;
}

let nicknameSynced = false;

export async function syncNickname(): Promise<void> {
  if (nicknameSynced || typeof window === "undefined") return;

  const sessionId = getSessionId();
  const nickname = getNickname();

  try {
    await fetch("/api/session/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, nickname }),
    });
    nicknameSynced = true;
  } catch (err) {
    console.error("Failed to sync nickname:", err);
  }
}
