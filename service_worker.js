const declarativeContent = chrome.declarativeContent;

if (declarativeContent) {
  chrome.runtime.onInstalled.addListener(() => {
    chrome.action.disable();

    declarativeContent.onPageChanged.removeRules(undefined, () => {
      declarativeContent.onPageChanged.addRules([
        {
          conditions: [
            new declarativeContent.PageStateMatcher({
              pageUrl: { urlMatches: "vk\\.(com|ru)" },
            }),
          ],
          actions: [
            declarativeContent.ShowAction
              ? new declarativeContent.ShowAction()
              : new declarativeContent.ShowPageAction(),
          ],
        },
      ]);
    });
  });
}

function sendBackground(tabId) {
  console.log("[storysaver]:", "sendBackground sending to tab " + tabId);
  chrome.tabs.sendMessage(tabId, { from: "background savestories" });
}

function backgroundListen(message) {
  console.log("[storysaver]:", "background listener");
  if (!message.from) {
    return;
  }

  switch (message.from) {
    case "content savestories":
      console.log("[storysaver]:", "message from content");
      console.warn("ignoring");
      break;
    case "popup savestories":
      console.log("[storysaver]:", "message from popup");
      if (message.tabId) sendBackground(message.tabId);
      break;
    default:
      break;
  }
}

chrome.runtime.onMessage.addListener(backgroundListen);
