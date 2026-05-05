// Content script for GitHub pages
// Monitors push events, commits, PRs, and issues

(function() {
  "use strict";

  let lastCheck = 0;
  const CHECK_INTERVAL = 5000; // Check every 5 seconds

  function checkGitHubActivity() {
    const now = Date.now();
    if (now - lastCheck < CHECK_INTERVAL) return;
    lastCheck = now;

    const url = window.location.href;

    // Check for push events on repo page
    if (url.includes("/commits/") || url.includes("/commit/")) {
      const commitTitle = document.querySelector(".commit-title, .markdown-title");
      if (commitTitle) {
        const message = commitTitle.textContent?.trim();
        if (message) {
          chrome.runtime.sendMessage({
            type: "GITHUB_ACTIVITY",
            data: {
              type: "commit",
              repo: extractRepo(url),
              message: message.substring(0, 100),
            },
          });
        }
      }
    }

    // Check for PR creation/merge
    if (url.includes("/pull/")) {
      const prTitle = document.querySelector(".js-issue-title, .gh-header-title");
      const stateLabel = document.querySelector(".State");

      if (prTitle) {
        const isMerged = stateLabel?.textContent?.includes("Merged");
        chrome.runtime.sendMessage({
          type: "GITHUB_ACTIVITY",
          data: {
            type: isMerged ? "pr_merged" : "pr",
            repo: extractRepo(url),
            message: prTitle.textContent?.trim().substring(0, 100),
          },
        });
      }
    }

    // Check for issue creation
    if (url.includes("/issues/") && !url.includes("/issues/new")) {
      const issueTitle = document.querySelector(".js-issue-title, .gh-header-title");
      if (issueTitle) {
        chrome.runtime.sendMessage({
          type: "GITHUB_ACTIVITY",
          data: {
            type: "issue",
            repo: extractRepo(url),
            message: issueTitle.textContent?.trim().substring(0, 100),
          },
        });
      }
    }

    // Check for code push (new files, changes)
    if (url.includes("/compare/") || url.includes("/tree/")) {
      const changedFiles = document.querySelector(".file-header, .diffstat");
      if (changedFiles) {
        chrome.runtime.sendMessage({
          type: "GITHUB_ACTIVITY",
          data: {
            type: "push",
            repo: extractRepo(url),
            message: "代码变更检测到",
          },
        });
      }
    }
  }

  function extractRepo(url) {
    const match = url.match(/github\.com\/([^\/]+\/[^\/]+)/);
    return match ? match[1] : "unknown/repo";
  }

  // Use MutationObserver to detect page changes (SPA navigation)
  const observer = new MutationObserver(() => {
    checkGitHubActivity();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  // Initial check
  checkGitHubActivity();
})();
