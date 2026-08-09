function contentListen(request, sender){
  console.log('[storysaver]:','received message in content listener');
  if(request.from=='background savestories'){
    console.log('[storysaver]:','content listener: from background');
    //sendResponse({"name":"Петя"});
    var script=document.createElement('script');
    script.src = chrome.runtime.getURL('content_make_body.js')
    script.type='text/javascript';
    script.async=true;
    script.id='savestories';
    script.onload = function() { this.remove(); };
    (document.head || document.documentElement).appendChild(script);
  }
}

chrome.runtime.onMessage.addListener(contentListen);

window.addEventListener("message", function(event) {
  if (event.source == window) {
    console.log('[storysaver]:','received message in content event listener');
    if(event.data.from=='document savestories'){
      console.log('[storysaver]:',"content event listener: from document");
      chrome.runtime.sendMessage({from:'content savestories', popupBody:event.data.popupBody, links:event.data.links});
    }
  }
});
