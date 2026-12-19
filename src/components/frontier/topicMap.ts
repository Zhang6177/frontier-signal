/**
 * Topic taxonomy display map.
 * Covers the original Frontier Signal 15-topic taxonomy; any topic not listed
 * (e.g. Chinese category labels produced by the Hermes cron) is shown as-is.
 */
export const TOPIC_ZH: Record<string, string> = {
  Evaluation: "评测基准",
  Memory: "记忆",
  Safety: "安全",
  Reasoning: "推理",
  "Agentic RL": "智能体强化学习",
  "Multi-Agent": "多智能体",
  "Data Synthesis": "数据合成",
  "GUI Agent": "界面智能体",
  "Agent Harness": "智能体框架",
  Embodied: "具身智能",
  "Self-Evolving": "自进化",
  General: "通用",
  "Agent Infra": "基础设施",
  Multimodal: "多模态",
  "Research Agent": "科研智能体",
};

export const TOPIC_COLOR: Record<string, string> = {
  Evaluation: "amber",
  Memory: "violet",
  Safety: "red",
  Reasoning: "blue",
  "Agentic RL": "lime",
  "Multi-Agent": "cyan",
  "Data Synthesis": "orange",
  "GUI Agent": "pink",
  "Agent Harness": "",
  Embodied: "cyan",
  "Self-Evolving": "lime",
  General: "",
  "Agent Infra": "",
  Multimodal: "pink",
  "Research Agent": "violet",
};

export function topicZh(topic: string): string {
  return TOPIC_ZH[topic] ?? topic;
}

export function topicColor(topic: string): string {
  return TOPIC_COLOR[topic] ?? "";
}
