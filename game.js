const levels = [
  {
    title: "Карта за правилом",
    text: "Не вгадуй. Знайди карту, яку можна вивести з правила: значення карти + позиція зліва = 11.",
    speech: "У фокусах перемагає не швидкість, а модель у голові.",
    clues: ["Позиції рахуються зліва направо: 1, 2, 3, 4.", "Валет = 11, дама = 12, король = 13, туз = 14.", "Тобі потрібна рівність, а не найсильніша карта."],
    setup: setupCardRule
  },
  {
    title: "Трекінг стаканів",
    text: "Монета стартує під лівим стаканом. Прочитай рухи, відкинь фальшивий жест і вибери фінальну позицію.",
    speech: "Мислення фокусника: відділяти дію від шуму.",
    clues: ["Справжній обмін: 1 ↔ 3.", "Фальшивий жест: 2 торкається столу, але нічого не міняє.", "Другий справжній обмін: 3 ↔ 2."],
    setup: setupCupTracking
  },
  {
    title: "Контроль уваги",
    text: "Збери міні-сцену у правильному порядку. Публіка має дивитись туди, де немає секретного руху.",
    speech: "Психологія сильніша за реквізит.",
    clues: ["Спочатку створи очікування.", "Потім дай паузу: мозок сам добудує історію.", "Секретний рух робиться перед фінальним показом."],
    setup: setupAttentionOrder
  },
  {
    title: "Код замка",
    text: "Втеча з ланцюгів - це задача на дедукцію. Обери код, який виконує всі умови.",
    speech: "Коли варіантів багато, хороші обмеження роблять фокус чистим.",
    clues: ["Код парний.", "У коді немає цифри 2.", "Сума цифр дорівнює 9.", "Середня цифра більша за першу."],
    setup: setupLockCode
  },
  {
    title: "Фінальний номер",
    text: "Застосуй усе разом: правило, пам'ять і відволікання. Обери метод, який пояснює фінальний трюк.",
    speech: "Фокус стає сильним, коли секрет виглядає як випадковість.",
    clues: ["Карта не зникла - її змусили вибрати.", "Монета не телепортувалась - її провели через обмін.", "Глядач запам'ятав ефект, а не механіку."],
    setup: setupFinalExam
  }
];

const state = {
  level: 0,
  score: 0,
  sound: true,
  busy: false,
  sequence: [],
  sequenceIndex: 0,
  revealedClues: 0
};

const scene = document.querySelector("#scene");
const challengeZone = document.querySelector("#challengeZone");
const speech = document.querySelector("#speech");
const levelLabel = document.querySelector("#levelLabel");
const missionTitle = document.querySelector("#missionTitle");
const missionText = document.querySelector("#missionText");
const progressFill = document.querySelector("#progressFill");
const actions = document.querySelector("#actions");
const score = document.querySelector("#score");
const magician = document.querySelector("#magician");
const sparkLayer = document.querySelector("#sparkLayer");
const soundButton = document.querySelector("#soundButton");
const sparkTemplate = document.querySelector("#sparkTemplate");
const clueLog = document.querySelector("#clueLog");

function init() {
  soundButton.addEventListener("click", () => {
    state.sound = !state.sound;
    soundButton.textContent = state.sound ? "♪" : "×";
    soundButton.setAttribute("aria-label", state.sound ? "Звук увімкнено" : "Звук вимкнено");
  });
  renderLevel();
}

function renderLevel() {
  state.busy = false;
  state.revealedClues = 0;
  state.sequence = [];
  state.sequenceIndex = 0;
  const level = levels[state.level];
  challengeZone.innerHTML = "";
  actions.innerHTML = "";
  clueLog.innerHTML = "";
  speech.textContent = level.speech;
  levelLabel.textContent = `Модуль ${state.level + 1} / ${levels.length}`;
  missionTitle.textContent = level.title;
  missionText.textContent = level.text;
  score.textContent = state.score;
  progressFill.style.width = `${(state.level / levels.length) * 100}%`;
  level.setup(level);
}

function addButton(label, onClick, variant = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `action-button ${variant}`.trim();
  button.textContent = label;
  button.addEventListener("click", onClick);
  actions.append(button);
  return button;
}

function addClue(text, type = "note") {
  const item = document.createElement("p");
  item.className = `clue ${type}`;
  item.textContent = text;
  clueLog.append(item);
}

function revealNextClue(level, playTone = true) {
  if (state.revealedClues >= level.clues.length) {
    speech.textContent = "Усі докази вже на столі. Тепер зроби висновок.";
    return;
  }
  addClue(level.clues[state.revealedClues]);
  state.revealedClues += 1;
  if (playTone) {
    beep(440 + state.revealedClues * 40, 0.06, "sine");
  }
}

function success(message, points = 20) {
  if (state.busy) return;
  state.busy = true;
  state.score += points;
  score.textContent = state.score;
  speech.textContent = message;
  cast();
  burst(18);
  setTimeout(() => {
    state.level += 1;
    if (state.level >= levels.length) {
      showFinale();
      return;
    }
    renderLevel();
  }, 1050);
}

function miss(message) {
  if (state.busy) return;
  speech.textContent = message;
  scene.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-7px)" },
      { transform: "translateX(7px)" },
      { transform: "translateX(0)" }
    ],
    { duration: 280, easing: "ease-out" }
  );
  beep(120, 0.07, "sawtooth");
}

function cast() {
  magician.classList.remove("cast");
  void magician.offsetWidth;
  magician.classList.add("cast");
  beep(520, 0.08, "triangle");
  setTimeout(() => beep(780, 0.08, "triangle"), 90);
}

function setupCardRule(level) {
  const row = document.createElement("div");
  row.className = "card-row smart-row";
  const cards = [
    { face: "7", value: 7 },
    { face: "9", value: 9 },
    { face: "8", value: 8 },
    { face: "A", value: 14 }
  ];

  cards.forEach((cardData, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card smart-card";
    card.innerHTML = `<strong>${cardData.face}</strong><small>позиція ${index + 1}</small>`;
    card.setAttribute("aria-label", `Карта ${cardData.face}, позиція ${index + 1}`);
    card.addEventListener("click", () => {
      const isCorrect = cardData.value + index + 1 === 11;
      if (isCorrect) {
        card.classList.add("correct");
        success("Правильно: 8 + позиція 3 = 11. Це вже не удача, а контроль вибору.", 22);
      } else {
        miss("Перевір формулу. Тут треба рахувати позицію разом зі значенням карти.");
      }
    });
    row.append(card);
  });

  challengeZone.append(row);
  addButton("Доказ", () => revealNextClue(level));
  addButton("Пояснити", () => {
    speech.textContent = "Це принцип форсування: глядач думає, що вибір вільний, але правило веде до однієї карти.";
  }, "secondary");
  addButton("Скинути", renderLevel, "danger");
  revealNextClue(level, false);
}

function setupCupTracking(level) {
  const row = document.createElement("div");
  row.className = "cups-row smart-row";
  const labels = ["1", "2", "3"];

  labels.forEach((label, index) => {
    const cup = document.createElement("button");
    cup.type = "button";
    cup.className = "cup tracker-cup";
    cup.textContent = label;
    cup.setAttribute("aria-label", `Стакан ${label}`);
    cup.addEventListener("click", () => {
      if (index === 1) {
        cup.classList.add("correct");
        success("Так. Після 1↔3 і 3↔2 монета закінчує під другим стаканом.", 24);
      } else {
        miss("Ти повівся на шум. Пройди обміни послідовно: старт 1, потім 3, потім 2.");
      }
    });
    row.append(cup);
  });

  challengeZone.append(row);
  addButton("Рухи", () => revealNextClue(level));
  addButton("Прогнати", () => animateCupTrace(row));
  addButton("Скинути", renderLevel, "danger");
  revealNextClue(level, false);
}

function animateCupTrace(row) {
  const cups = row.querySelectorAll(".cup");
  const path = [0, 2, 1];
  path.forEach((index, step) => {
    setTimeout(() => {
      cups[index].classList.add("memory-flash");
      beep(460 + step * 90, 0.06, "sine");
      setTimeout(() => cups[index].classList.remove("memory-flash"), 440);
    }, step * 520);
  });
  speech.textContent = "Підсвічено шлях монети, а не шлях руки.";
}

function setupAttentionOrder(level) {
  const board = document.createElement("div");
  board.className = "sequence-board";
  const steps = [
    { label: "секретний рух", key: "move" },
    { label: "очікування", key: "setup" },
    { label: "пауза", key: "pause" },
    { label: "показ", key: "reveal" }
  ];
  const correct = ["setup", "pause", "move", "reveal"];
  state.sequence = correct;

  steps.forEach((step) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "logic-chip";
    chip.textContent = step.label;
    chip.addEventListener("click", () => {
      const expected = state.sequence[state.sequenceIndex];
      if (step.key !== expected) {
        state.sequenceIndex = 0;
        board.querySelectorAll(".logic-chip").forEach((item) => item.classList.remove("locked"));
        miss("Порядок розвалився. Спочатку керуй увагою, потім роби секретний рух.");
        return;
      }
      chip.classList.add("locked");
      state.sequenceIndex += 1;
      burst(5);
      if (state.sequenceIndex === state.sequence.length) {
        success("Сцена зібрана: очікування, пауза, секретний рух, показ.", 26);
      }
    });
    board.append(chip);
  });

  challengeZone.append(board);
  addButton("Доказ", () => revealNextClue(level));
  addButton("Порядок", () => {
    speech.textContent = "Очікування → пауза → секретний рух → показ.";
  }, "secondary");
  addButton("Скинути", renderLevel, "danger");
  revealNextClue(level, false);
}

function setupLockCode(level) {
  const row = document.createElement("div");
  row.className = "code-grid";
  const codes = ["144", "270", "360", "531"];

  codes.forEach((code) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "code-card";
    button.textContent = code;
    button.addEventListener("click", () => {
      if (code === "360") {
        button.classList.add("correct");
        success("Код 360 виконує всі умови. Замок відкрито логікою, не силою.", 28);
      } else {
        miss("Одна з умов не сходиться. Перевір парність, суму цифр і середню цифру.");
      }
    });
    row.append(button);
  });

  challengeZone.append(row);
  addButton("Умова", () => revealNextClue(level));
  addButton("Фільтр", () => {
    speech.textContent = "Відсікай варіанти по одному. 360: парний, без 2, 3+6+0=9, 6 більше за 3.";
  }, "secondary");
  addButton("Скинути", renderLevel, "danger");
  revealNextClue(level, false);
}

function setupFinalExam(level) {
  const board = document.createElement("div");
  board.className = "final-grid";
  const methods = [
    { label: "випадкова удача", correct: false },
    { label: "форсування + трекінг + пауза", correct: true },
    { label: "швидкість рук без плану", correct: false },
    { label: "секрет у реквізиті", correct: false }
  ];

  methods.forEach((method) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "method-card";
    button.textContent = method.label;
    button.addEventListener("click", () => {
      if (method.correct) {
        button.classList.add("correct");
        success("Фінальний висновок точний: трюк тримається на системі, а не на диві.", 30);
      } else {
        miss("Це пояснення занадто слабке. Сильний фокус має план, трекінг і контроль уваги.");
      }
    });
    board.append(button);
  });

  challengeZone.append(board);
  addButton("Доказ", () => revealNextClue(level));
  addButton("Суть", () => {
    speech.textContent = "Для 14+ рівня відповідь має пояснювати механіку, а не просто називати ефект.";
  }, "secondary");
  addButton("Скинути", renderLevel, "danger");
  revealNextClue(level, false);
}

function showFinale() {
  progressFill.style.width = "100%";
  speech.textContent = "Ти не просто пройшов трюки. Ти навчився читати їхню логіку.";
  burst(32);
  const finale = document.createElement("div");
  finale.className = "finale";
  finale.innerHTML = `
    <div class="finale-box">
      <h2>Іспит складено</h2>
      <p>Ти розібрав форсування, трекінг, контроль уваги, дедукцію і фінальну механіку. Це вже не дитяча магія, а мислення ілюзіоніста.</p>
      <p class="final-score">Інсайт: ${state.score}</p>
      <button class="play-button" type="button">Пройти ще раз</button>
    </div>
  `;
  scene.append(finale);
  finale.querySelector("button").addEventListener("click", () => {
    state.level = 0;
    state.score = 0;
    finale.remove();
    renderLevel();
  });
}

function burst(amount) {
  const rect = scene.getBoundingClientRect();
  for (let index = 0; index < amount; index += 1) {
    const spark = sparkTemplate.content.firstElementChild.cloneNode(true);
    spark.style.left = `${rect.width / 2 + random(-80, 80)}px`;
    spark.style.top = `${rect.height / 2 + random(-40, 80)}px`;
    spark.style.setProperty("--dx", `${random(-150, 150)}px`);
    spark.style.setProperty("--dy", `${random(-170, 40)}px`);
    sparkLayer.append(spark);
    setTimeout(() => spark.remove(), 850);
  }
}

function random(min, max) {
  return Math.round(Math.random() * (max - min) + min);
}

function beep(frequency, duration, type) {
  if (!state.sound) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.value = 0.035;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
  oscillator.stop(context.currentTime + duration);
}

init();
