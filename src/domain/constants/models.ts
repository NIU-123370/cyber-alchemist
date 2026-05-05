export interface AIModel {
  id: string;
  name: string;
  provider: string;
  description: string;
}

export const AVAILABLE_MODELS: AIModel[] = [
  { id: "glm-4.7-flash", name: "GLM-4.7-Flash", provider: "智谱AI", description: "快速响应，适合日常炼化" },
  { id: "glm-4-flash", name: "GLM-4-Flash", provider: "智谱AI", description: "轻量快速，性价比高" },
];
