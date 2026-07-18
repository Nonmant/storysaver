chrome.runtime.onInstalled.addListener(() => {
  // disable the action by default
  chrome.action.disable();

  // remove existing rules so only ours are applied
  chrome.declarativeContent.onPageChanged.removeRules(undefined, () => {
    chrome.declarativeContent.onPageChanged.addRules([
      {
        conditions: [
          new chrome.declarativeContent.PageStateMatcher({
            pageUrl: { urlMatches: 'vk\\.(com|ru)' }
          })
        ],
        actions: [
          chrome.declarativeContent.ShowAction
            ? new chrome.declarativeContent.ShowAction()
            : new chrome.declarativeContent.ShowPageAction(),
        ],
      }
    ]);
  });
});

function sendBackground(tabId) {
  console.log('[storysaver]:',"sendBackground sending to tab "+tabId);
  //chrome.tabs.sendMessage(tab.id, {from:'background savestories'}, function(response) {alert(response.name);});
  chrome.tabs.sendMessage(tabId, { from: 'background savestories' });
}

function backgroundListen(message) {
  console.log('[storysaver]:','background listener');
  if (message.from)
    switch (message.from) {
      case 'content savestories':
        console.log('[storysaver]:','message from content');
        console.warn("ignoring")
        break;

      case 'popup savestories':
        console.log('[storysaver]:','message from popup');
        if (message.tabId) sendBackground(message.tabId);
        break;
      default:
        break;
    }
}

chrome.runtime.onMessage.addListener(backgroundListen);
