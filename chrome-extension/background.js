// Background service worker for Cyber Implant extension

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GITHUB_ACTIVITY") {
    handleGitHubActivity(message.data);
    sendResponse({ success: true });
  } else if (message.type === "FEISHU_ACTIVITY") {
    handleFeishuActivity(message.data);
    sendResponse({ success: true });
  }
});

async function handleGitHubActivity(data) {
  const stored = await chrome.storage.local.get(["githubActivity", "fragments"]);

  const activity = {
    type: data.type, // "push", "commit", "pr", "issue"
    repo: data.repo,
    message: data.message,
    timestamp: Date.now(),
  };

  // Store activity
  await chrome.storage.local.set({ githubActivity: activity });

  // Add fragment
  const fragments = stored.fragments || [];
  fragments.push({
    text: `GitHub ${data.type}: ${data.message || data.repo}`,
    timestamp: Date.now(),
    source: "github",
  });

  // Keep only last 10 fragments
  if (fragments.length > 10) {
    fragments.splice(0, fragments.length - 10);
  }

  await chrome.storage.local.set({ fragments });

  // Show notification
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: "义体检测到活动",
    message: `GitHub ${data.type}: ${data.message || data.repo}`,
    priority: 1,
  });
}

async function handleFeishuActivity(data) {
  const stored = await chrome.storage.local.get(["feishuActivity", "fragments"]);

  const activity = {
    type: data.type, // "edit", "comment", "create"
    title: data.title,
    timestamp: Date.now(),
  };

  await chrome.storage.local.set({ feishuActivity: activity });

  const fragments = stored.fragments || [];
  fragments.push({
    text: `飞书文档${data.type}: ${data.title}`,
    timestamp: Date.now(),
    source: "feishu",
  });

  if (fragments.length > 10) {
    fragments.splice(0, fragments.length - 10);
  }

  await chrome.storage.local.set({ fragments });

  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: "义体检测到活动",
    message: `飞书文档${data.type}: ${data.title}`,
    priority: 1,
  });
}

// Check for inactivity (every 30 minutes)
setInterval(async () => {
  const data = await chrome.storage.local.get(["githubActivity", "feishuActivity", "sessionId"]);

  if (!data.sessionId) return;

  const lastActivity = Math.max(
    data.githubActivity?.timestamp || 0,
    data.feishuActivity?.timestamp || 0
  );

  const hoursSinceActivity = (Date.now() - lastActivity) / 3600000;

  // If no activity for 4+ hours, send a reminder
  if (hoursSinceActivity >= 4) {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon128.png",
      title: "义体能量警告",
      message: "检测到底层驱动缺失。请补充能源（记录生活）。",
      priority: 0,
    });
  }
}, 30 * 60 * 1000);
