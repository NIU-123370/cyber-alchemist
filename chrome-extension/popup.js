// Popup script for Cyber Implant extension

const API_BASE = "http://localhost:3000/api";

document.addEventListener("DOMContentLoaded", async () => {
  const githubStatus = document.getElementById("github-status");
  const feishuStatus = document.getElementById("feishu-status");
  const fragmentsCount = document.getElementById("fragments-count");
  const fragmentDisplay = document.getElementById("fragment-display");
  const fragmentText = document.getElementById("fragment-text");
  const forgeBtn = document.getElementById("forge-btn");
  const notification = document.getElementById("notification");

  // Load stored data
  const data = await chrome.storage.local.get([
    "githubActivity", "feishuActivity", "fragments", "sessionId"
  ]);

  const fragments = data.fragments || [];
  const sessionId = data.sessionId || "";

  // Update GitHub status
  if (data.githubActivity) {
    const ago = getTimeAgo(data.githubActivity.timestamp);
    githubStatus.innerHTML = `<span class="dot active"></span>${ago}`;
    githubStatus.className = "status-value active";
  }

  // Update Feishu status
  if (data.feishuActivity) {
    const ago = getTimeAgo(data.feishuActivity.timestamp);
    feishuStatus.innerHTML = `<span class="dot active"></span>${ago}`;
    feishuStatus.className = "status-value active";
  }

  // Update fragments count
  fragmentsCount.textContent = fragments.length;

  // Show latest fragment
  if (fragments.length > 0) {
    const latest = fragments[fragments.length - 1];
    fragmentDisplay.style.display = "block";
    fragmentText.textContent = latest.text;
  }

  // Enable forge button if we have activity
  if (data.githubActivity || data.feishuActivity) {
    forgeBtn.disabled = false;
    forgeBtn.textContent = "⚡ 炼化义体碎片";

    // Check if enough time has passed since last activity
    const lastActivity = Math.max(
      data.githubActivity?.timestamp || 0,
      data.feishuActivity?.timestamp || 0
    );
    const minutesAgo = (Date.now() - lastActivity) / 60000;

    if (minutesAgo < 5) {
      forgeBtn.textContent = "⚡ 立即炼化";
    }
  }

  // Forge button click
  forgeBtn.addEventListener("click", async () => {
    if (!sessionId) {
      showNotification("请先在赛博炼金器中登录", "error");
      return;
    }

    forgeBtn.disabled = true;
    forgeBtn.textContent = "炼化中...";

    try {
      // Collect activity data
      const activities = [];
      if (data.githubActivity) {
        activities.push(`GitHub提交: ${data.githubActivity.type}`);
      }
      if (data.feishuActivity) {
        activities.push(`飞书文档: ${data.feishuActivity.type}`);
      }

      const text = activities.join("，") || "使用义体插件工作";

      const res = await fetch(`${API_BASE}/forge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          text: `[义体监测] ${text}`,
        }),
      });

      if (res.ok) {
        const result = await res.json();
        showNotification(`炼化成功！获得 ${result.rarity} 级成就: ${result.name}`, "success");

        // Clear fragments
        await chrome.storage.local.set({ fragments: [] });
        fragmentsCount.textContent = "0";

        // Open result in new tab
        window.open(`http://localhost:3000/result/${result.id}`, "_blank");
      } else {
        const err = await res.json();
        showNotification(err.error || "炼化失败", "error");
      }
    } catch (err) {
      showNotification("连接失败，请确保炼金器正在运行", "error");
    } finally {
      forgeBtn.disabled = false;
      forgeBtn.textContent = "⚡ 炼化义体碎片";
    }
  });

  function showNotification(msg, type) {
    notification.textContent = msg;
    notification.className = type;
    setTimeout(() => {
      notification.className = "";
    }, 5000);
  }

  function getTimeAgo(timestamp) {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "刚刚";
    if (minutes < 60) return `${minutes}分钟前`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}小时前`;
    return `${Math.floor(hours / 24)}天前`;
  }
});
