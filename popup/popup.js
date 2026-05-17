async function loadSettings() {
  let timer = await chrome.storage.sync.get({ thresholdMinutes: 5 });
  document.getElementById("custom-timer").value = timer.thresholdMinutes;
}

loadSettings();

async function updateTimer(newTimer) {
  if (newTimer > 120 || newTimer < 0) return;

  const updatedTimer = await chrome.storage.sync.set({
    thresholdMinutes: newTimer,
  });

  document.getElementById("custom-timer").value = newTimer;
}

document.getElementById("btn-increase").addEventListener("click", async () => {
  const currentTimer = Number(document.getElementById("custom-timer").value);
  updateTimer(currentTimer + 1);
});

document.getElementById("btn-decrease").addEventListener("click", async () => {
  const currentTimer = Number(document.getElementById("custom-timer").value);
  updateTimer(currentTimer - 1);
});

document.getElementById("custom-timer").addEventListener("change", async () => {
  const newValue = Number(document.getElementById("custom-timer").value);
  updateTimer(newValue);
});
