const takeStack = document.getElementById('take-stack');
const orbitCards = [...takeStack.querySelectorAll('.orbit-card')];
const orbitCaption = document.getElementById('orbit-caption');

let currentCard = 0;
let swipeStart;

function rotateCards(direction) {
  currentCard = (currentCard + direction + orbitCards.length) % orbitCards.length;
  const positions = ['center', 'right', 'left'];

  orbitCards.forEach((card, index) => {
    const position = (index - currentCard + orbitCards.length) % orbitCards.length;
    card.dataset.position = positions[position];
  });

  orbitCaption.textContent = orbitCards[currentCard].querySelector('strong').textContent;
}

document.getElementById('previous-take').addEventListener('click', () => rotateCards(-1));
document.getElementById('swap-takes').addEventListener('click', () => rotateCards(1));

takeStack.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;

  swipeStart = { x: event.clientX, y: event.clientY };
  takeStack.setPointerCapture(event.pointerId);
});

takeStack.addEventListener('pointerup', (event) => {
  if (!event.isPrimary || !swipeStart) return;

  const x = event.clientX - swipeStart.x;
  const y = event.clientY - swipeStart.y;
  swipeStart = undefined;

  if (Math.abs(x) >= 32 && Math.abs(x) > Math.abs(y)) {
    rotateCards(x < 0 ? 1 : -1);
  }
});

takeStack.addEventListener('lostpointercapture', () => {
  swipeStart = undefined;
});
const themePicker = document.getElementById('site-theme');
const themeKey = 'taketwo-colour-theme-v6';

try {
  const saved = localStorage.getItem(themeKey);

  if ([...themePicker.options].some((option) => option.value === saved)) {
    themePicker.value = saved;
  }
} catch {
  // The picker still works for this visit if storage is unavailable.
}

function applyTakeTwoTheme() {
  document.documentElement.dataset.theme = themePicker.value;
}

applyTakeTwoTheme();

themePicker.addEventListener('change', () => {
  applyTakeTwoTheme();

  try {
    localStorage.setItem(themeKey, themePicker.value);
  } catch {
    // Some private browsing contexts restrict storage.
  }
});
if ('IntersectionObserver' in window &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add('scroll-reveal');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });

  document.querySelectorAll('.practice-guide, .practice-skills, .destination-card')
    .forEach((section) => reveal.observe(section));
}
const takeTwoPages = [...document.querySelectorAll('[data-page]')];

const formerLinks = {
  '#studio': 'practice',
  '#question-bank': 'questions',
  '#faq': 'faq'
};

function displayTakeTwoPage() {
  const url = new URL(location.href);
  const requested = url.searchParams.get('page') || formerLinks[url.hash];
  const selected =
    takeTwoPages.find((view) => view.dataset.page === requested) || takeTwoPages[0];

  for (const view of takeTwoPages) {
    view.hidden = view !== selected;

    if (view.hidden) {
      view.querySelectorAll('audio, video').forEach((player) => {
        if (!player.srcObject) player.pause();
      });
    }
  }

  const heading = selected.querySelector('h1, h2');
  document.title = selected.dataset.page === 'home'
    ? 'TakeTwo — Interview practice'
    : heading.textContent + ' — TakeTwo';
}

function openTakeTwoPage(page) {
  const url = page === 'home' ? './' : '?page=' + page;
  const next = new URL(url, location.href);

  if (next.href !== location.href) history.pushState(null, '', next);
  displayTakeTwoPage();
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');

  if (!link || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;

  const raw = link.getAttribute('href');
  if (!raw.startsWith('?page=') && raw !== './' && raw !== './#guide-title') return;

  event.preventDefault();

  const next = new URL(raw, location.href);
  if (next.href !== location.href) history.pushState(null, '', next);

  displayTakeTwoPage();

  const target = next.hash
    ? document.getElementById(next.hash.slice(1))
    : document.querySelector('[data-page]:not([hidden]) h1, [data-page]:not([hidden]) h2');

  target?.setAttribute('tabindex', '-1');
  target?.focus({ preventScroll: true });

  if (next.hash) target?.scrollIntoView();
  else window.scrollTo(0, 0);
});

window.addEventListener('popstate', displayTakeTwoPage);
displayTakeTwoPage();
const sampleAudio = document.getElementById('hero-audio');
const samplePlay = document.getElementById('hero-play');
const sampleCaption = document.getElementById('hero-caption');
const sampleStatus = document.getElementById('audio-status');
const wave = document.getElementById('wave');
const takeButtons = [...document.querySelectorAll('[data-take]')];
const audioSources = ['take-1.mp3', 'take-2.mp3'];

let selectedTake = 0;

// Create the bars used in the sample audio animation.
for (let index = 0; index < 56; index++) {
  const bar = document.createElement('i');
  const envelope = Math.sin(Math.PI * (index + 1) / 57);
  const amplitude = 0.35 + 0.65 * Math.abs(Math.sin(index * 1.8));

  bar.style.setProperty('--height', (7 + envelope * amplitude * 70) + 'px');
  bar.style.setProperty('--delay', -(index % 9) * 65 + 'ms');
  wave.append(bar);
}

function chooseTake(index) {
  if (index === selectedTake) return;

  selectedTake = index;
  sampleAudio.pause();
  sampleAudio.src = audioSources[index];
  sampleStatus.textContent = '';

  takeButtons.forEach((button, position) => {
    button.setAttribute('aria-pressed', String(position === index));
  });

  if (index === 0) {
    sampleCaption.textContent =
      '“We built a website for a college hackathon. It helped patients prepare for hospital visits.”';
  } else {
    const contribution = document.createElement('mark');
    contribution.textContent = 'I designed the pre-visit page and wrote a checklist';

    sampleCaption.replaceChildren(
      '“My team built a website to help patients prepare for hospital visits. ',
      contribution,
      ' patients could follow before leaving home.”'
    );
  }
}

function playSample() {
  sampleStatus.textContent = '';

  sampleAudio.play().catch((error) => {
    if (error.name !== 'AbortError') {
      sampleStatus.textContent = 'Audio could not play. You can read the answer above.';
    }
  });
}

function updatePlayback() {
  const playing = !sampleAudio.paused && !sampleAudio.ended;

  wave.classList.toggle('playing', playing);
  samplePlay.firstElementChild.textContent = playing ? 'Ⅱ' : '▶';
  samplePlay.setAttribute('aria-label', playing ? 'Pause sample' : 'Play sample');
}

takeButtons.forEach((button, index) => {
  button.addEventListener('click', () => chooseTake(index));
});

samplePlay.addEventListener('click', () => {
  if (sampleAudio.paused || sampleAudio.ended) playSample();
  else sampleAudio.pause();
});

document.getElementById('hear-change').addEventListener('click', () => {
  chooseTake(1);
  sampleAudio.currentTime = 4;
  playSample();
});

for (const event of ['playing', 'pause', 'ended', 'emptied']) {
  sampleAudio.addEventListener(event, updatePlayback);
}

for (const id of ['practice', 'sample', 'record']) {
  document.getElementById(id).addEventListener('click', () => sampleAudio.pause());
}

// Pause other recordings so only one answer plays at a time.
document.addEventListener('play', (event) => {
  const current = event.target;
  if (!(current instanceof HTMLMediaElement) || current.srcObject) return;

  for (const player of document.querySelectorAll('audio, video')) {
    if (player !== current && !player.srcObject && !player.paused) player.pause();
  }
}, true);

const sampleProgress = document.getElementById('sample-progress');

function updateSampleProgress() {
  const duration = sampleAudio.duration;

  sampleProgress.value = Number.isFinite(duration) && duration > 0
    ? Math.min(1, sampleAudio.currentTime / duration)
    : 0;
}

for (const event of ['timeupdate', 'loadedmetadata', 'emptied', 'seeking']) {
  sampleAudio.addEventListener(event, updateSampleProgress);
}
const openCameraCheck = document.getElementById('open-camera-check');
const cameraCheck = document.getElementById('camera-check');
const checkFeed = document.getElementById('check-feed');
const checkVideo = document.getElementById('check-video');
const checkStatus = document.getElementById('check-status');
const enableCheck = document.getElementById('enable-camera-check');
const disableCheck = document.getElementById('disable-camera-check');

let checkStream;
let checkRequest = 0;

function stopCameraCheck() {
  checkRequest++;
  checkStream?.getTracks().forEach((track) => track.stop());
  checkStream = undefined;
  checkVideo.srcObject = null;
  checkFeed.hidden = true;
  enableCheck.hidden = false;
  enableCheck.disabled = false;
  disableCheck.hidden = true;
  checkStatus.textContent = 'Camera is off.';
}

openCameraCheck.addEventListener('click', () => {
  checkStatus.textContent = 'Preview uses your camera only.';
  cameraCheck.showModal();
});

cameraCheck.addEventListener('close', stopCameraCheck);
window.addEventListener('pagehide', stopCameraCheck);

disableCheck.addEventListener('click', () => {
  stopCameraCheck();
  enableCheck.focus();
});

enableCheck.addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    checkStatus.textContent = 'This browser could not open the camera. Try opening TakeTwo directly in Chrome or Edge.';
    return;
  }

  const request = ++checkRequest;
  enableCheck.disabled = true;
  checkStatus.textContent = 'Waiting for camera permission…';

  try {
    const granted = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false
    });

    if (request !== checkRequest || !cameraCheck.open) {
      granted.getTracks().forEach((track) => track.stop());
      return;
    }

    checkStream = granted;
    checkVideo.srcObject = checkStream;
    checkFeed.hidden = false;
    enableCheck.hidden = true;
    disableCheck.hidden = false;
    checkStatus.textContent = 'Camera is on. Closing this preview turns it off.';
    disableCheck.focus();

    for (const track of checkStream.getVideoTracks()) {
      track.addEventListener('ended', () => {
        if (request !== checkRequest) return;

        stopCameraCheck();
        checkStatus.textContent = 'Camera disconnected. You can try turning it on again.';
      });
    }
  } catch {
    if (request !== checkRequest || !cameraCheck.open) return;

    stopCameraCheck();
    checkStatus.textContent = 'Camera unavailable. Check site permissions or close other apps using the camera.';
  }
});
function createMovementReview() {
  const width = 48;
  const height = 32;
  const canvas = document.createElement('canvas');

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d', { willReadFrequently: true });
  let previous;
  let lastSample = -1;
  let samples = 0;
  const moments = [];

  return {
    moments,

    get hasComparison() {
      return samples > 1;
    },

    sample(video, seconds) {
      if (!context || video.readyState < 2 || seconds - lastSample < 0.5) return;

      lastSample = seconds;
      const cropWidth = video.videoWidth * 0.65;
      const cropHeight = video.videoHeight * 0.8;

      if (!cropWidth || !cropHeight) return;

      context.drawImage(
        video,
        (video.videoWidth - cropWidth) / 2,
        0,
        cropWidth,
        cropHeight,
        0,
        0,
        width,
        height
      );

      const pixels = context.getImageData(0, 0, width, height).data;
      const brightness = new Uint8Array(width * height);
      let changed = 0;
      let totalShift = 0;

      for (let index = 0; index < brightness.length; index++) {
        const offset = index * 4;
        brightness[index] = Math.round(
          (pixels[offset] * 3 + pixels[offset + 1] * 6 + pixels[offset + 2]) / 10
        );

        if (!previous) continue;

        const shift = brightness[index] - previous[index];
        totalShift += shift;
        if (Math.abs(shift) >= 28) changed++;
      }

      samples++;

      const lastMoment = moments.at(-1);

      if (
        changed / brightness.length >= 0.15 &&
        Math.abs(totalShift) / brightness.length < 20 &&
        moments.length < 8 &&
        (!lastMoment || seconds - lastMoment.time >= 2)
      ) {
        moments.push({
          time: Math.max(0, seconds - 0.6),
          note: 'Review movement here'
        });
      }

      previous = brightness;
    }
  };
}
function scoreDelivery(frames) {
  const audible = frames.filter((frame) => frame.level >= 0.012);
  if (audible.length < 12) return null;

  const levels = audible.map((frame) => frame.level).sort((a, b) => a - b);
  const median = levels[Math.floor(levels.length / 2)];
  const steady = audible.filter(({ level }) => level >= median / 3 && level <= median * 3);
  const clear = audible.filter(({ level, clipped }) => level >= 0.025 && !clipped);
  const first = audible[0].time;
  const last = audible.at(-1).time;
  const markers = [];

  let previous = first;
  let paused = 0;
  let longestPause = { seconds: 0, time: first };

  for (const frame of audible) {
    const gap = frame.time - previous;

    if (gap > longestPause.seconds) {
      longestPause = { seconds: gap, time: previous };
    }

    if (gap >= 1.5) {
      paused += gap;

      if (markers.length < 5) {
        markers.push({
          time: previous,
          note: 'Long pause · ' + gap.toFixed(1) + ' sec'
        });
      }
    }

    previous = frame.time;
  }

  const quiet = audible.find(({ level }) => level < 0.025);
  const clipped = audible.find((frame) => frame.clipped);

  if (quiet && audible.length - clear.length >= 3) {
    markers.push({ time: quiet.time, note: 'Low volume · check your mic distance' });
  }

  if (clipped) {
    markers.push({ time: clipped.time, note: 'Audio peaked · try lowering mic input' });
  }

  markers.sort((a, b) => a.time - b.time);

  const percent = (value) => Math.round(value * 100);

  return {
    scores: [
      ['Delivery', percent(steady.length / audible.length), 'How steady your speaking volume was'],
      ['Audio clarity', percent(clear.length / audible.length), 'How often your audio was loud enough without peaking'],
      ['Speaking flow', percent(1 - paused / (last - first)), 'Time without long pauses during your answer']
    ],
    markers,
    longestPause
  };
}

function startSpeechReview(stream) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio || !stream.getAudioTracks().length) return;

  let context;

  try {
    context = new Audio();

    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    context.createMediaStreamSource(stream).connect(analyser);
    context.resume().catch(() => {});

    const buffer = new Float32Array(analyser.fftSize);
    const frames = [];
    const started = performance.now();

    const timer = setInterval(() => {
      if (context.state !== 'running' || document.hidden) return;

      analyser.getFloatTimeDomainData(buffer);

      let energy = 0;
      let peaks = 0;

      for (const sample of buffer) {
        energy += sample * sample;
        if (Math.abs(sample) >= 0.98) peaks++;
      }

      frames.push({
        time: (performance.now() - started) / 1000,
        level: Math.sqrt(energy / buffer.length),
        clipped: peaks >= 2
      });
    }, 100);

    return {
      finish() {
        clearInterval(timer);
        if (context.state !== 'closed') context.close().catch(() => {});
        return scoreDelivery(frames);
      }
    };
  } catch {
    context?.close().catch(() => {});
  }
}

function renderSpeechReview(container, report) {
  container.replaceChildren();

  const heading = document.createElement('h3');
  heading.textContent = 'Speaking feedback';
  container.append(heading);

  const note = document.createElement('p');
  note.className = 'note';

  if (!report) {
    note.textContent = 'There wasn’t enough audio to score. Try a longer answer and check your microphone.';
    container.append(note);
    return;
  }

  const cards = document.createElement('dl');
  cards.className = 'speech-scores';

  for (const [label, value, detail] of report.scores) {
    const card = document.createElement('div');
    const name = document.createElement('dt');
    const result = document.createElement('dd');
    const description = document.createElement('dd');

    name.textContent = label;
    result.textContent = value + '%';
    description.className = 'note';
    description.textContent = detail;

    card.append(name, result, description);
    cards.append(card);
  }

  note.textContent = 'Estimates from your microphone. Background noise can affect them. These scores measure volume and pauses. Review the recording to hear how clearly you pronounced your words.';
  container.append(cards, note);
}
// PART 4 - Navigation

const get = (id) => document.getElementById(id);

get("practice").onclick = function () {
    openTakeTwoPage("practice");
};

get("sample").onclick = function () {
    openTakeTwoPage("sample");
};


// PART 5 - Interview questions

const questions = {
    project: [
        "Tell me about a project you worked on.",
        "What problem does your project solve?",
        "What was your contribution?",
        "What technologies did you use?",
        "What makes your project unique?",
        "What would you improve if you had another week?"
    ],

    hr: [
        "Tell me about yourself.",
        "What are your strengths?",
        "Why should we hire you?",
        "What are your career goals?",
        "How do you handle pressure?",
        "Describe your teamwork experience."
    ],

    technical: [
        "What is a programming language?",
        "What is an array?",
        "What is a function?",
        "Explain the difference between C and Python.",
        "What is object-oriented programming?",
        "How do you debug a program?"
    ]
};

const pack = get("question-pack");
const question = get("question");

function showQuestion() {
    get("prompt-preview").textContent = question.value;
}

function loadQuestions() {

    question.replaceChildren();

    questions[pack.value].forEach(function (text) {
        question.add(new Option(text, text));
    });

    showQuestion();
}

pack.onchange = loadQuestions;
question.onchange = showQuestion;

get("random-question").onclick = function () {

    let index;

    do {
        index = Math.floor(
            Math.random() * question.options.length
        );
    } while (
        question.options.length > 1 &&
        index === question.selectedIndex
    );

    question.selectedIndex = index;

    showQuestion();

    get("question-announcement").textContent =
        "Your new interview question is ready.";
};

get("custom-question-form").onsubmit = function (event) {

    event.preventDefault();

    const text = get("custom-question").value.trim();

    if (!text) return;

    question.add(new Option(text, text));

    question.value = text;

    showQuestion();
};

loadQuestions();


// PART 6 - Question bank

function loadQuestionBank() {

    const container = get("bank-packs");
    const filter = get("bank-filter").value;

    container.replaceChildren();

    Object.entries(questions).forEach(function (entry) {

        const category = entry[0];
        const items = entry[1];

        if (filter !== "all" && filter !== category) return;

        const card = document.createElement("article");

        const heading = document.createElement("h3");
        heading.textContent = category.toUpperCase();

        card.appendChild(heading);

        items.forEach(function (text) {

            const button = document.createElement("button");

            button.className = "secondary";
            button.textContent = text;

            button.onclick = function () {

                if (recorder || takes.length) {
                    alert("Finish your current practice or start over.");
                    return;
                }

                pack.value = category;

                loadQuestions();

                question.value = text;

                showQuestion();

                openTakeTwoPage("practice");
            };

            card.appendChild(button);
        });

        container.appendChild(card);
    });
}

get("bank-filter").onchange = loadQuestionBank;


// PART 7 - Camera and recording

let stream;
let recorder;
let chunks = [];
let analysis;
let started;
let clock;
let takes = [];
let starting = false;
let requestNumber = 0;

const preview = get("preview");

function showPanel(panel) {

    ["record-panel", "review-panel", "compare-panel"]
        .forEach(function (id) {
            get(id).hidden = id !== panel;
        });
}

function updateTimer() {

    const seconds = Math.floor(
        (Date.now() - started) / 1000
    );

    get("timer").textContent =
        Math.floor(seconds / 60) + ":" +
        String(seconds % 60).padStart(2, "0");
}

function releaseCamera() {

    stream?.getTracks().forEach(function (track) {
        track.stop();
    });

    stream = undefined;
    preview.srcObject = null;

    clearInterval(clock);

    get("camera").hidden = true;
    get("timer").hidden = true;
}

async function beginRecording() {

    if (starting || recorder) return;

    starting = true;

    const request = ++requestNumber;

    get("record").disabled = true;
    get("status").textContent = "Opening camera...";

    try {

        stopCameraCheck();

        const granted = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

        if (request !== requestNumber ||
            document.querySelector('[data-page="practice"]').hidden) {

            granted.getTracks().forEach(track => track.stop());
            return;
        }

        stream = granted;

        preview.srcObject = stream;

        get("camera").hidden = false;
        get("timer").hidden = false;

        preview.muted = true;

        await preview.play();

        if (request !== requestNumber) {
            releaseCamera();
            return;
        }

        chunks = [];

        recorder = new MediaRecorder(stream);

        recorder.ondataavailable = function (event) {

            if (event.data.size > 0) {
                chunks.push(event.data);
            }
        };

        recorder.onstop = finishRecording;

        recorder.start();

        analysis = startSpeechReview(stream);

        started = Date.now();

        updateTimer();

        clock = setInterval(updateTimer, 1000);

        get("record").hidden = true;
        get("stop").hidden = false;

        get("status").textContent = "Recording your answer...";

    } catch (error) {

        releaseCamera();

        recorder = undefined;

        get("status").textContent =
            "Unable to record. Check camera and microphone permissions.";

    } finally {

        starting = false;
        get("record").disabled = false;
    }
}

get("record").onclick = beginRecording;

get("stop").onclick = function () {

    if (recorder?.state === "recording") {

        get("stop").disabled = true;

        recorder.stop();
    }
};

function finishRecording() {

    const duration = Math.round(
        (Date.now() - started) / 1000
    );

    const report = analysis?.finish();

    analysis = undefined;

    const blob = new Blob(chunks, {
        type: recorder.mimeType
    });

    const url = URL.createObjectURL(blob);

    takes.push({
        url: url,
        duration: duration,
        report: report
    });

    releaseCamera();

    recorder = undefined;

    get("record").hidden = false;
    get("stop").hidden = true;
    get("stop").disabled = false;
    get("reset").hidden = false;

    if (takes.length === 1) {

        get("review-video").src = url;

        renderSpeechReview(
            get("review-speech"),
            report
        );

        showPanel("review-panel");

        get("status").textContent =
            "Review your first answer.";

    } else {

        compareRecordings();
    }
}


// Camera framing guide

get("framing").onchange = function () {

    get("frame-outline").hidden = !this.checked;
};


// Silent video replay

get("mute").onclick = function () {

    const video = get("review-video");

    video.muted = !video.muted;

    this.textContent = video.muted
        ? "Enable sound"
        : "Silent replay";

    this.setAttribute("aria-pressed", String(video.muted));
};


// Record second answer

get("retry").onclick = function () {

    get("review-video").pause();

    showPanel("record-panel");

    get("record").textContent = "Record second take";

    get("status").textContent =
        "Try answering the same question again.";

    pack.disabled = true;
    question.disabled = true;
    get("random-question").disabled = true;
    get("use-custom-question").disabled = true;
};


// PART 8 - Compare recordings

function compareRecordings() {

    showPanel("compare-panel");

    const first = takes[0];
    const second = takes[1];

    get("first-video").src = first.url;
    get("second-video").src = second.url;

    get("first-video").hidden = false;
    get("second-video").hidden = false;

    get("first-duration").textContent =
        "Duration: " + first.duration + " seconds";

    get("second-duration").textContent =
        "Duration: " + second.duration + " seconds";

    get("first-speech").hidden = false;
    get("second-speech").hidden = false;

    renderSpeechReview(
        get("first-speech"),
        first.report
    );

    renderSpeechReview(
        get("second-speech"),
        second.report
    );

    const goal = document.querySelector(
        'input[name="goal"]:checked'
    );

    get("goal-summary").textContent =
        "Your goal: " + (goal?.value || "Improve your answer");

    get("change-summary").textContent =
        "Compare your two answers and review your speaking feedback.";

    get("comparison-note").textContent =
        "Scores estimate microphone volume and speaking pauses.";

    get("status").textContent =
        "Both interview recordings are ready!";

    get("first-confidence").hidden = false;
    get("second-confidence").hidden = false;

    get("download-notes").hidden = false;

    get("followup-question").textContent =
        "What did you learn from this experience?";
}


// Download practice notes

get("download-notes").onclick = function () {

    let text = "TAKETWO - INTERVIEW PRACTICE\n\n";

    text += "Question: " + question.value + "\n\n";

    takes.forEach(function (take, index) {

        text += "Take " + (index + 1) + "\n";

        text += "Duration: " + take.duration + " seconds\n";

        take.report?.scores.forEach(function (score) {

            text += score[0] + ": " + score[1] + "%\n";
        });

        text += "\n";
    });

    const blob = new Blob([text], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "TakeTwo-Practice-Notes.txt";

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
};


// Start over

function resetPractice() {

    if (recorder || starting) return;

    takes.forEach(function (take) {
        URL.revokeObjectURL(take.url);
    });

    takes = [];

    ["review-video", "first-video", "second-video"]
        .forEach(function (id) {

            get(id).pause();
            get(id).removeAttribute("src");
            get(id).load();
        });

    showPanel("record-panel");

    get("record").textContent = "Record first take";

    get("reset").hidden = true;

    get("status").textContent = "Ready to practice";

    pack.disabled = false;
    question.disabled = false;

    get("random-question").disabled = false;
    get("use-custom-question").disabled = false;
}

get("reset").onclick = resetPractice;


// Follow-up question

get("followup").onclick = function () {

    resetPractice();

    const text = "What did you learn from this experience?";

    question.add(new Option(text, text));

    question.value = text;

    showQuestion();
};


// Stop camera when leaving practice

function checkRecordingPage() {

    const page = document.querySelector(
        '[data-page="practice"]'
    );

    if (page.hidden) {

        requestNumber++;

        if (recorder?.state === "recording") {
            recorder.stop();
        } else {
            releaseCamera();
        }
    }
}

document.addEventListener("click", function () {

    setTimeout(checkRecordingPage, 0);
});

window.addEventListener("popstate", checkRecordingPage);

window.addEventListener("pagehide", function () {

    requestNumber++;

    analysis?.finish();

    releaseCamera();
});


// Initialize website

loadQuestionBank();

console.log("TakeTwo is ready!");