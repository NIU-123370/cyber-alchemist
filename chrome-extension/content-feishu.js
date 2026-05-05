// Content script for Feishu/Lark pages
// Monitors document editing and creation

(function() {
  "use strict";

  let lastCheck = 0;
  const CHECK_INTERVAL = 10000; // Check every 10 seconds
  let lastDocTitle = "";

  function checkFeishuActivity() {
    const now = Date.now();
    if (now - lastCheck < CHECK_INTERVAL) return;
    lastCheck = now;

    const url = window.location.href;

    // Check for document editing
    if (url.includes("/docx/") || url.includes("/wiki/") || url.includes("/sheets/")) {
      // Try to get document title
      const titleElement = document.querySelector(
        '[data-testid="doc-title"], .doc-title, .wiki-title, .sheet-name, h1'
      );

      if (titleElement) {
        const title = titleElement.textContent?.trim();
        if (title && title !== lastDocTitle) {
          lastDocTitle = title;

          // Detect if this is a new document or edit
          const isNew = url.includes("/new") || document.querySelector('[data-testid="new-doc"]');
          const type = isNew ? "create" : "edit";

          chrome.runtime.sendMessage({
            type: "FEISHU_ACTIVITY",
            data: {
              type,
              title: title.substring(0, 100),
            },
          });
        }
      }
    }

    // Check for comment activity
    const commentBox = document.querySelector(
      '[data-testid="comment-input"], .comment-editor, .mention-input'
    );
    if (commentBox && commentBox === document.activeElement) {
      chrome.runtime.sendMessage({
        type: "FEISHU_ACTIVITY",
        data: {
          type: "comment",
          title: lastDocTitle || "文档评论",
        },
      });
    }
  }

  // Use MutationObserver for SPA changes
  const observer = new MutationObserver(() => {
    checkFeishuActivity();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  // Also listen for save events
  document.addEventListener("keydown", (e) => {
    // Ctrl+S / Cmd+S
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      setTimeout(() => {
        chrome.runtime.sendMessage({
          type: "FEISHU_ACTIVITY",
          data: {
            type: "save",
            title: lastDocTitle || "文档保存",
          },
        });
      }, 500);
    }
  });

  // Initial check
  checkFeishuActivity();
})();
