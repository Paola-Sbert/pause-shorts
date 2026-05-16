let isInShorts = false;
let timerId = null;
let timerStartTime = null;
let overlay = null;
let accumulatedSeconds = 0;
let accumulatedDate = "";
let heartbeatId = null;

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
    stopHeartbeat();
    cancelTimer();
  }

  isInShorts = isShorts;
}

async function startTimer() {
  cancelTimer();
  const { thresholdMinutes } = await chrome.storage.sync.get({
    thresholdMinutes: 5,
  });
  const ms = thresholdMinutes * 60 * 1000;
  timerStartTime = Date.now();

  console.log(`[PauseShorts] Timer started for ${thresholdMinutes} minutes`);

  await startHeartbeat();

  timerId = setTimeout(() => {
    const elapsedMs = Date.now() - timerStartTime;
    const elapsedMin = Math.round(elapsedMs / 60000);
    console.log("[PauseShorts] ⏰ Timer completed!");
    pauseVideo();
    showOverlay(elapsedMin);
  }, ms);
}

function cancelTimer() {
  if (timerId) {
    destroyOverlay();
    clearTimeout(timerId);
    timerId = null;
    timerStartTime = null;
    console.log("[PauseShorts] Timer cancelled");
  }
}

function findVideo() {
  const selectors = ["#shorts-player video", "video.video-stream", "video"];

  for (const selector of selectors) {
    const short = document.querySelector(selector);
    if (short) return short;
  }

  return null;
}

function resumeVideo() {
  let short = findVideo();

  if (!short) return;

  short.play();
}

function pauseVideo() {
  let short = findVideo();

  if (!short) return;

  short.pause();
}

function createOverlay(minutes) {
  let cardOverlay = document.createElement("div");
  cardOverlay.classList.add("mpt-card");

  let titleOverlay = document.createElement("h2");
  titleOverlay.classList.add("mpt-title");
  titleOverlay.innerText = "¿Momento de hacer una pausa?";

  let bodyOverlay = document.createElement("p");
  bodyOverlay.classList.add("mpt-body");
  bodyOverlay.innerHTML = `Has estado scrolleando por <strong>${minutes} minutos</strong>.<br>
      ¿Seguro que quieres seguir?`;

  let btnPrimaryOverlay = document.createElement("button");
  btnPrimaryOverlay.classList.add("mpt-btn-primary");
  btnPrimaryOverlay.innerText = "Seguir viendo";
  btnPrimaryOverlay.addEventListener("click", () => {
    destroyOverlay();
    resumeVideo();
    stopHeartbeat();
    startTimer();
  });

  let btnSecodnaryOverlay = document.createElement("button");
  btnSecodnaryOverlay.classList.add("mpt-btn-secondary");
  btnSecodnaryOverlay.innerText = "Cerrar pestaña";
  btnSecodnaryOverlay.addEventListener("click", () => {
    chrome.runtime
      .sendMessage({ action: "closeTab" })
      .catch(() => console.warn("[PauseShorts] Failed to close tab"));
  });

  let btnContainer = document.createElement("div");
  btnContainer.classList.add("mpt-btn-container");
  btnContainer.append(btnPrimaryOverlay, btnSecodnaryOverlay);

  cardOverlay.append(titleOverlay, bodyOverlay, btnContainer);

  let containerOverlay = document.createElement("div");
  containerOverlay.classList.add("mpt-overlay");

  containerOverlay.appendChild(cardOverlay);
  overlay = containerOverlay;

  return containerOverlay;
}

function styledOverlay() {
  if (!document.querySelector("#mpt-styles")) {
    const style = document.createElement("style");
    style.id = "mpt-styles";
    style.textContent = `
      .mpt-overlay {
        position: fixed; inset: 0; z-index: 999999;
        background: rgba(1, 1, 1, 0.7);
        display: flex; align-items: center; justify-content: center;
        font-family: system-ui, -apple-system, sans-serif;
        animation: mpt-fadeIn 300ms ease;
      }
      .mpt-card {
        background: #FFFAF5;
        border-radius: 16px; padding: 48px 40px;
        max-width: 440px; width: 90%;
        box-shadow: 0 4px 24px rgba(0,0,0,0.08);
        text-align: center;
      }
      
      .mpt-title {
        font-size: 24px; font-weight: 600; color: #1A1612;
        margin: 0 0 12px 0;
      }
      .mpt-body {
        font-size: 16px; color: #6B5F4E; line-height: 1.6;
        margin: 0 0 32px 0;
      }

      .mpt-btn-container {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-top: 32px;
      }

      .mpt-btn-primary {
        display: block; width: 100%;
        padding: 14px 24px; margin-bottom: 12px;
        background: #C4673A; color: white;
        border: none; border-radius: 8px;
        font-size: 16px; font-weight: 500;
        cursor: pointer;
      }
      .mpt-btn-primary:hover { background: #A85430; }
      .mpt-btn-secondary {
        display: block; width: 100%;
        padding: 14px 24px;
        background: transparent; color: #6B5F4E;
        border: 1.5px solid #D4C9B8; border-radius: 8px;
        font-size: 16px; cursor: pointer;
      }
      .mpt-btn-secondary:hover { border-color: #6B5F4E; }
      @keyframes mpt-fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      @media (min-width: 480px) {
        .mpt-btn-container {
          flex-direction: row;
        }
        .mpt-btn-primary,
        .mpt-btn-secondary {
          flex: 1;
          margin-bottom: 0;
        }
      }
    `;

    document.head.appendChild(style);
  }
}

function handleKeydown(event) {
  if (event.key === "Escape") {
    destroyOverlay();
    resumeVideo();
    stopHeartbeat();
    startTimer();
  }
}

function showOverlay(minutes) {
  if (overlay) return;

  styledOverlay();
  overlay = createOverlay(minutes);

  document.body.appendChild(overlay);

  document.addEventListener("keydown", handleKeydown);
}

function destroyOverlay() {
  if (!overlay) return;
  overlay.remove();
  overlay = null;

  document.removeEventListener("keydown", handleKeydown);

  const style = document.querySelector("#mpt-styles");
  if (style) style.remove();
}

function formatYearMonthDay(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

async function readAccumulated() {
  try {
    const today = formatYearMonthDay(new Date());
    const lastAccumulatedDate =
      await chrome.storage.local.get("accumulatedDate");
    const lastAccumulatedSeconds =
      await chrome.storage.local.get("accumulatedSeconds");
    accumulatedDate = today;

    if (today !== lastAccumulatedDate.accumulatedDate) {
      accumulatedSeconds = 0;
      await chrome.storage.local.set({ accumulatedDate: accumulatedDate });
      await chrome.storage.local.set({
        accumulatedSeconds: accumulatedSeconds,
      });
    } else {
      accumulatedSeconds = lastAccumulatedSeconds.accumulatedSeconds;
    }
  } catch (error) {
    accumulatedSeconds = 0;
    console.warn(error);
  }
}

async function writeAccumulated(seconds) {
  try {
    await chrome.storage.local.set({
      accumulatedSeconds: seconds,
      accumulatedDate,
    });
  } catch (error) {
    console.warn(error);
  }
}

async function startHeartbeat() {
  if (heartbeatId) {
    clearInterval(heartbeatId);
    heartbeatId = null;
  }

  await readAccumulated();
  heartbeatId = setInterval(() => {
    accumulatedSeconds += 10;
    writeAccumulated(accumulatedSeconds);
  }, 10000);
}

function stopHeartbeat() {
  if (heartbeatId) clearInterval(heartbeatId);
  writeAccumulated(accumulatedSeconds);
  heartbeatId = null;
}

function formatAccumulatedTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);

  if (minutes <= 0) return "0 minutos";

  if (0 < minutes && minutes < 60) {
    return minutes === 1 ? `${minutes} minuto` : `${minutes} minutos`;
  } else if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const min = minutes % 60;

    if (min === 0) {
      return hours === 1 ? `${hours} hora` : `${hours} horas`;
    } else if (min === 1) {
      return hours === 1
        ? `${hours} hora y ${min} minuto`
        : `${hours} horas y ${min} minuto`;
    }

    return hours === 1
      ? `${hours} hora y ${min} minutos`
      : `${hours} horas y ${min} minutos`;
  }
}

handleNavigation();

document.addEventListener("yt-navigate-finish", handleNavigation);

let observer = new MutationObserver(handleNavigation);

observer.observe(document.body, {
  childList: true,
});
