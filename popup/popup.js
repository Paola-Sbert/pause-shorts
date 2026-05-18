async function loadSettings() {
  try {
    let timer = await chrome.storage.sync.get({ thresholdMinutes: 5 });
    document.getElementById("custom-timer").value = timer.thresholdMinutes;
    showHumanReadableTimer(timer.thresholdMinutes);
  } catch (error) {
    console.error("Error loading settings:", error);
    document.getElementById("custom-timer").value = 5;
    showHumanReadableTimer(5);
  }
}

async function updateTimer(newTimer) {
  newTimer = Math.round(newTimer);
  if (isNaN(newTimer)) return;
  if (newTimer > 120) newTimer = 120;
  if (newTimer < 1) newTimer = 1;

  try {
    await chrome.storage.sync.set({
      thresholdMinutes: newTimer,
    });
  } catch (error) {
    console.error("Error saving to storage:", error);
    return; // No actualizamos la UI si falló el guardado
  }

  document.getElementById("custom-timer").value = newTimer;
  showHumanReadableTimer(newTimer);
  showToast();
}


function formatMinutes(minutes) {
  if (minutes < 60) {
    return `${minutes}min`;
  } else {
    let hours = Math.floor(minutes / 60);
    let min = minutes % 60;

    if (hours === 1) {
      return min === 0 ? `${hours}h` : `${hours}h ${min}min`;
    }

    return min === 0 ? `${hours}hs` : `${hours}hs ${min}min`;
  }
}

function showHumanReadableTimer(timer) {
  if (timer >= 60) {
    document.getElementById("human-readable-timer").innerText =
      formatMinutes(timer);
  } else {
    document.getElementById("human-readable-timer").innerText = "";
  }
}

function showToast() {
  let toast = document.getElementById("toast-auto-save");
  toast.classList.add("visible");

  setTimeout(() => {
    toast.classList.remove("visible");
  }, 2000);
}

async function initPopup() {
  await loadSettings();
  const timerInput = document.getElementById("custom-timer");

  document.getElementById("btn-increase").addEventListener("click", async () => {
    const currentTimer = Number(timerInput.value);
    await updateTimer(currentTimer + 1);
  });

  document.getElementById("btn-decrease").addEventListener("click", async () => {
    const currentTimer = Number(timerInput.value);
    await updateTimer(currentTimer - 1);
  });

  timerInput.addEventListener("change", async () => {
    const raw = timerInput.value;
    if (raw === "") {
      const stored = await chrome.storage.sync.get({ thresholdMinutes: 5 });
      timerInput.value = stored.thresholdMinutes;
      showHumanReadableTimer(stored.thresholdMinutes);
      return;
    }
    const newValue = Number(raw);
    if (isNaN(newValue)) {
      const stored = await chrome.storage.sync.get({ thresholdMinutes: 5 });
      timerInput.value = stored.thresholdMinutes;
      showHumanReadableTimer(stored.thresholdMinutes);
      return;
    }
    await updateTimer(newValue);
  });
}

initPopup();
