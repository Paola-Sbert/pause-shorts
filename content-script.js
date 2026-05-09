let isInShorts = false;
let timerId = null;

function isYTShortsUrl(url) {
  if (!url) return;

  const parsedUrl = new URL(url);
  const pathSegments = parsedUrl.pathname.split("/");

  return pathSegments[1] === "shorts";
}

function handleNavigation() {
  let url = window.location.href;
  let isShorts = isYTShortsUrl(url);

  if (isShorts && !isInShorts) {
    console.log("[PauseShorts] Entrando a shorts");
    startTimer();
  } else if (!isShorts && isInShorts) {
    console.log("[PauseShorts] Saliendo de shorts");
    cancelTimer();
  }

  isInShorts = isShorts;
}

function cancelTimer() {
  if (timerId) {
    clearTimeout(timerId);
    timerId = null;
    console.log("[PauseShorts] Timer cancelled");
  }
}

async function startTimer() {
  cancelTimer();
  const { thresholdMinutes } = await chrome.storage.sync.get({
    thresholdMinutes: 5,
  });
  const ms = thresholdMinutes * 60 * 1000;

  console.log(`[PauseShorts] Timer started for ${thresholdMinutes} minutes`);

  timerId = setTimeout(() => {
    console.log("[PauseShorts] ⏰ Timer completed!");
  }, ms);
}

handleNavigation();

document.addEventListener("yt-navigate-finish", handleNavigation);

let observer = new MutationObserver(handleNavigation);

observer.observe(document.body, {
  childList: true,
});
