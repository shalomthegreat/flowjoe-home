// Progressive enhancement: the native audio controls remain usable without JS.
// Only a direct playback or seek interaction may start a media request.
(() => {
  const card = document.querySelector(".r-podcast");
  if (!card) return;
  const audio = card.querySelector("audio");
  const controls = card.querySelector("[data-podcast-controls]");
  const play = card.querySelector("[data-podcast-play]");
  const seek = card.querySelector("[data-podcast-seek]");
  const elapsed = card.querySelector("[data-podcast-elapsed]");
  const total = card.querySelector("[data-podcast-duration]");
  const speed = card.querySelector("[data-podcast-speed]");
  const mute = card.querySelector("[data-podcast-mute]");
  const status = card.querySelector("[data-podcast-status]");
  if (![audio, controls, play, seek, elapsed, total, speed, mute, status].every(Boolean) || typeof audio.play !== "function") return;

  const initialDuration = Number(seek.max);
  let duration = initialDuration;
  let pendingSeek = null;
  let preview = null;
  let requestedLoad = false;
  let loadFailed = false;
  let wantedPlay = false;
  let playSerial = 0;

  const clamp = (time) => Math.min(duration, Math.max(0, Number.isFinite(time) ? time : 0));
  const clock = (time) => {
    const seconds = Math.floor(Math.max(0, time));
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  };
  const spoken = (time) => {
    const seconds = Math.floor(Math.max(0, time));
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return minutes + " " + (minutes === 1 ? "minute" : "minutes") + " " + remainder + " " + (remainder === 1 ? "second" : "seconds");
  };
  function message(text = "") {
    status.textContent = text;
    status.hidden = !text;
  }
  function updateTime() {
    if (Number.isFinite(audio.duration) && audio.duration > 0) duration = audio.duration;
    const time = clamp(preview ?? pendingSeek ?? audio.currentTime);
    if (Number(seek.max) !== duration) seek.max = String(duration);
    if (preview === null) seek.value = String(time);
    seek.style.setProperty("--seek-progress", (duration > 0 ? time / duration * 100 : 0) + "%");
    seek.setAttribute("aria-valuetext", spoken(time) + " of " + spoken(duration));
    elapsed.textContent = clock(time);
    total.textContent = clock(duration);
  }
  function updatePlay() {
    const active = wantedPlay || !audio.paused && !audio.ended;
    play.dataset.playing = String(active);
    play.setAttribute("aria-label", active ? "Pause podcast" : "Play podcast");
    play.title = active ? "Pause podcast" : "Play podcast";
  }
  function updateMute() {
    mute.setAttribute("aria-pressed", String(audio.muted));
    mute.title = audio.muted ? "Unmute podcast" : "Mute podcast";
  }
  function updateSpeed() {
    if (Array.from(speed.options).some((option) => Number(option.value) === audio.playbackRate)) speed.value = String(audio.playbackRate);
  }

  function applySeek() {
    if (pendingSeek === null || audio.readyState === 0) return;
    const time = clamp(pendingSeek);
    try {
      audio.currentTime = time;
      pendingSeek = null;
    } catch {
      message("Could not seek yet. Try again or open the audio file.");
      pendingSeek = null;
    }
    updateTime();
  }
  function requestSeek() {
    pendingSeek = clamp(Number(seek.value));
    preview = null;
    message();
    if (audio.readyState > 0) applySeek();
    else if (!requestedLoad || loadFailed || audio.error || audio.paused && !wantedPlay && audio.networkState <= 1) {
      loadFailed = false;
      requestedLoad = true;
      // Seeking is an explicit interaction; load metadata, not playback.
      audio.preload = "metadata";
      audio.load();
    }
    updateTime();
  }

  play.addEventListener("click", async () => {
    if (wantedPlay || !audio.paused && !audio.ended) {
      wantedPlay = false;
      playSerial++;
      audio.pause();
      message();
      updatePlay();
      return;
    }
    message();
    if (loadFailed || audio.error) {
      loadFailed = false;
      requestedLoad = false;
      audio.load();
    }
    if (audio.ended) audio.currentTime = 0;
    const serial = ++playSerial;
    requestedLoad = true;
    wantedPlay = true;
    updatePlay();
    try {
      await audio.play();
      if (serial === playSerial) {
        wantedPlay = false;
        updatePlay();
      }
    } catch (error) {
      if (serial !== playSerial) return;
      wantedPlay = false;
      if (error?.name !== "AbortError") message("Audio could not play. Try Play again or open the audio file.");
      updatePlay();
    }
  });
  seek.addEventListener("input", () => {
    preview = clamp(Number(seek.value));
    updateTime();
  });
  seek.addEventListener("change", requestSeek);
  seek.addEventListener("pointercancel", () => { preview = null; updateTime(); });
  seek.addEventListener("blur", () => { if (preview !== null) { preview = null; updateTime(); } });
  mute.addEventListener("click", () => { audio.muted = !audio.muted; updateMute(); });
  speed.addEventListener("change", () => {
    const rate = Number(speed.value);
    if (![0.75, 1, 1.25, 1.5, 1.75, 2].includes(rate)) return;
    try {
      audio.defaultPlaybackRate = rate;
      audio.playbackRate = rate;
      updateSpeed();
    } catch {
      message("Playback speed is not available in this browser.");
      updateSpeed();
    }
  });

  audio.addEventListener("loadedmetadata", () => { applySeek(); updateTime(); });
  audio.addEventListener("durationchange", updateTime);
  audio.addEventListener("timeupdate", updateTime);
  audio.addEventListener("seeked", updateTime);
  audio.addEventListener("play", updatePlay);
  audio.addEventListener("playing", () => { message(); updatePlay(); });
  audio.addEventListener("pause", () => {
    if (audio.paused) {
      wantedPlay = false;
      if (status.textContent === "Buffering audio…") message();
    }
    updatePlay();
    updateTime();
  });
  audio.addEventListener("ended", () => { wantedPlay = false; updatePlay(); updateTime(); });
  audio.addEventListener("waiting", () => { if (wantedPlay || !audio.paused) message("Buffering audio…"); });
  // With a <source> child, a transport failure can be emitted on the source
  // rather than the audio element; capture it too. Cancel any outstanding
  // play() promise and reselect the source on the next explicit retry.
  audio.addEventListener("error", () => {
    wantedPlay = false;
    requestedLoad = false;
    loadFailed = true;
    playSerial++;
    audio.pause();
    message("Audio could not load. Try Play again or open the audio file.");
    updatePlay();
  }, true);
  audio.addEventListener("volumechange", updateMute);
  audio.addEventListener("ratechange", updateSpeed);

  updateTime();
  updatePlay();
  updateMute();
  updateSpeed();
  // Do not hide the native player until the custom controls are fully wired.
  audio.controls = false;
  audio.hidden = true;
  controls.hidden = false;
})();
