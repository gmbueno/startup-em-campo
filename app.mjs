import { exercises, sources, topics } from "./conteudo.mjs";

const paths = {
  plane: '<path d="m3 10 18-7-7 18-4-7-7-4Zm7 4 11-11"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  left: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  external: '<path d="M13 5h6v6m0-6-8 8m6 0v6H5V7h6"/>',
  bulb: '<path d="M9 18h6m-5 3h4M12 3a6 6 0 0 0-4 10.5c1 .9 1 1.8 1 2.5h6c0-.7 0-1.6 1-2.5A6 6 0 0 0 12 3Z"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm8 4.5L12 12 4 7.5M12 12v9M8 5.3l8 4.5"/>',
  megaphone: '<path d="M3 9h5l11-4v14l-11-4H3V9Zm5 0v6m-2 0 2 5h3l-2-5m13-5v4"/>',
  tag: '<path d="M3 4h8l10 10-7 7L3 10V4Zm4 4h.01"/>',
  chart: '<path d="M3 4v16h18M7 15l5-5 4 2 5-6m-4 0h4v4"/>',
  team: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 5a3 3 0 1 1 0 6m2 3a4 4 0 0 1 3 4v2"/>',
  coins: '<ellipse cx="10" cy="6" rx="6" ry="3"/><path d="M4 6v8c0 1.7 2.7 3 6 3m-6-7c0 1.7 2.7 3 6 3m6-7v4"/><circle cx="16.5" cy="16.5" r="4.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  quiz: '<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
  cards: '<rect x="7" y="6" width="12" height="14" rx="2"/><path d="M4 16V6a3 3 0 0 1 3-3h9m-5 8h4m-4 4h4"/>',
  shuffle: '<path d="M3 7h2c5 0 6 10 11 10h4m-4-4 4 4-4 4M3 17h2c2 0 3-2 4-4m4-3c1-2 2-3 4-3h3m-4-4 4 4-4 4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  cross: '<path d="m6 6 12 12M18 6 6 18"/>',
  repeat: '<path d="M4 12a8 8 0 1 1 2.4 5.7M4 5v7h7"/>',
  book: '<path d="M12 6v14M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2V4Z"/>',
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
}

const $ = (selector) => document.querySelector(selector);
const home = $("#home");
const screen = $("#screen");
const byId = Object.fromEntries(exercises.map(item => [item.id, item]));
const byTopic = Object.fromEntries(topics.map(topic => [topic.id, topic]));
const counts = Object.fromEntries(topics.map(topic => [topic.id, exercises.filter(item => item.topic === topic.id).length]));
const modes = { quiz: "Simulado", cards: "Flashcards" };
const routes = { quiz: "simulado", cards: "flashcards" };
const mainTitle = "Startup em Campo · Simulados e flashcards";
const storageKey = "startup-em-campo:progresso:v1";
const sessionKey = "startup-em-campo:sessao:v1";

function readStorage(storage, key) {
  try {
    return JSON.parse(window[storage].getItem(key));
  } catch {
    return null;
  }
}

function writeStorage(storage, key, value) {
  try {
    window[storage].setItem(key, JSON.stringify(value));
  } catch {
    // The activity still works when browser storage is blocked.
  }
}

const previous = readStorage("localStorage", storageKey);
const progress = { quiz: previous?.quiz ?? {}, cards: previous?.cards ?? {} };
let session = readStorage("sessionStorage", sessionKey);
let mode = "quiz";
let size = "5";

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function topicName(topic) {
  return byTopic[topic]?.title ?? "Trilhas misturadas";
}

function itemName(activeMode, count) {
  if (activeMode === "quiz") return count === 1 ? "pergunta" : "perguntas";
  return count === 1 ? "flashcard" : "flashcards";
}

function reviewItems(activeMode) {
  return exercises.filter(item => progress[activeMode][item.id]?.needsReview);
}

function routeFor(activeMode, topic) {
  return "#" + routes[activeMode] + "/" + topic;
}

function newSession(activeMode, topic, length = "5", specifiedItems) {
  const eligible = specifiedItems ?? (topic === "revisao"
    ? reviewItems(activeMode)
    : exercises.filter(item => topic === "todas" || item.topic === topic));
  if (!eligible.length) return false;

  const ordered = shuffle(eligible);
  if (!specifiedItems && topic !== "revisao") {
    ordered.sort((a, b) => Number(Boolean(progress[activeMode][a.id])) - Number(Boolean(progress[activeMode][b.id])));
  }
  const selected = length === "all" || topic === "revisao" ? ordered : ordered.slice(0, Number(length));
  session = {
    route: routeFor(activeMode, topic),
    mode: activeMode,
    topic,
    length,
    index: 0,
    queue: selected.map(item => ({ id: item.id, options: shuffle([item.correct, ...item.distractors]) })),
    answers: {},
    revealed: false,
  };
  saveSession();
  return true;
}

function start(activeMode, topic, length, specifiedItems) {
  if (!newSession(activeMode, topic, length, specifiedItems)) return;
  if (location.hash === session.route) {
    showRoute();
  } else {
    location.hash = session.route;
  }
}

function saveSession() {
  writeStorage("sessionStorage", sessionKey, session);
}

function recordAnswer(id, correct) {
  const previousRecord = progress[session.mode][id];
  progress[session.mode][id] = {
    accomplished: Boolean(previousRecord?.accomplished || correct),
    needsReview: !correct,
  };
  writeStorage("localStorage", storageKey, progress);
}

function updateHome() {
  document.querySelectorAll("[data-mode]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  });
  document.querySelectorAll("[data-size]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.size === size));
  });
  $("#mode-description").textContent = mode === "quiz"
    ? "Responda a casos práticos e confira a explicação na hora."
    : "Pense na resposta, vire o cartão e marque o que quer revisar.";
  $("#topic-grid").innerHTML = topics.map(topic =>
    `<button type="button" class="topic-card tone-${topic.tone}" data-topic="${topic.id}">
      <span class="topic-icon">${icon(topic.icon)}</span>
      <span class="topic-card-arrow">${icon("arrow")}</span>
      <span class="topic-title">${topic.title}</span>
      <span class="topic-description">${topic.description}</span>
      <span class="topic-count">${counts[topic.id]} ${itemName(mode, counts[topic.id])}</span>
    </button>`
  ).join("");
}

function placeFocus(selector, scroll = false) {
  const element = $(selector);
  if (!element) return;
  element.focus({ preventScroll: true });
  if (scroll) element.scrollIntoView({ block: "nearest" });
}

function showRoute({ initial = false } = {}) {
  const route = location.hash;
  const atTracks = route === "#trilhas";
  const isHome = ["", "#inicio", "#trilhas", "#conteudo"].includes(route);
  const study = /^#(simulado|flashcards)\/([a-z]+)$/.exec(route);
  home.hidden = !isHome;
  screen.hidden = isHome;
  document.querySelectorAll(".nav-link").forEach(link => {
    if (link.hash === route) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });

  if (isHome) {
    document.title = mainTitle;
    if (atTracks) {
      $("#trilhas").scrollIntoView();
      placeFocus("#tracks-title");
    } else if (route === "#conteudo") {
      placeFocus("#conteudo", true);
    } else if (!initial) {
      window.scrollTo(0, 0);
      placeFocus("#conteudo");
    }
    return;
  }

  if (route === "#fontes") {
    renderSources();
  } else if (route === "#progresso") {
    renderProgress();
  } else if (study && (byTopic[study[2]] || ["todas", "revisao"].includes(study[2]))) {
    const activeMode = study[1] === routes.quiz ? "quiz" : "cards";
    if (session?.route !== route || !session?.queue?.every(entry => byId[entry.id])) {
      if (!newSession(activeMode, study[2])) {
        location.replace("#progresso");
        return;
      }
    }
    renderStudy();
  } else {
    location.replace("#inicio");
    return;
  }
  window.scrollTo(0, 0);
  placeFocus("#screen-title");
}

function sourceLink(sourceId) {
  const source = sources[sourceId];
  return `<a class="source-link" href="${source.url}" target="_blank" rel="noopener">
    <span>${source.title} <span class="source-author">· ${source.author}</span></span>${icon("external")}
  </a>${source.moment ? `<small class="source-moment">${source.moment}</small>` : ""}`;
}

function renderStudy() {
  const { mode: activeMode, topic, index, queue, revealed, answers } = session;
  const title = topic === "revisao" ? "Revisão" : topicName(topic);
  document.title = modes[activeMode] + " · " + title + " · Startup em Campo";
  if (index >= queue.length) {
    renderResult();
    return;
  }

  const entry = queue[index];
  const item = byId[entry.id];
  const answered = Object.hasOwn(answers, item.id);
  const count = queue.length;
  screen.innerHTML = `<section class="study">
    <div class="study-top"><a class="back-link" href="#trilhas">${icon("left")} <span>Trilhas</span></a>
      <span class="study-mode">${icon(activeMode)} ${modes[activeMode]}</span></div>
    <div class="study-progress">
      <span>${title}</span><span>${index + 1} de ${count}</span>
      <progress value="${Object.keys(answers).length}" max="${count}" aria-label="Itens concluídos"></progress>
    </div>
    <article class="study-panel ${activeMode === "cards" ? "flash-panel" : ""}">
      <p class="eyebrow study-topic tone-${byTopic[item.topic].tone}">${byTopic[item.topic].title}</p>
      ${activeMode === "quiz" ? renderQuestion(item, entry.options, answered) : renderCard(item, revealed)}
    </article>
  </section>`;
}

function renderQuestion(item, options, answered) {
  const selected = session.answers[item.id];
  const correct = selected === options.indexOf(item.correct);
  const buttons = options.map((option, i) => {
    const answerStatus = answered && option === item.correct ? " correct" : answered && i === selected ? " incorrect" : "";
    const statusLabel = answerStatus === " correct" ? '<span class="sr-only">, resposta correta</span>' :
      answerStatus === " incorrect" ? '<span class="sr-only">, sua resposta incorreta</span>' : "";
    return `<button type="button" class="answer${answerStatus}" data-answer="${i}" ${answered ? "disabled" : ""}>
      <span class="letter" aria-hidden="true">${"ABCD"[i]}</span><span>${option}${statusLabel}</span>
      ${answerStatus ? icon(answerStatus === " correct" ? "check" : "cross") : ""}
    </button>`;
  }).join("");

  return `<h1 id="screen-title" tabindex="-1">${item.question}</h1><div class="answers">${buttons}</div>
    ${answered ? `<div class="feedback ${correct ? "correct" : "incorrect"}">
      <h2 id="answer-feedback" tabindex="-1">${icon(correct ? "check" : "cross")} ${correct ? "Acertou!" : "Quase! Veja por quê"}</h2>
      <p>${item.explanation}</p>
      <p class="source-label">Material de origem</p>${sourceLink(item.source)}
    </div>
    <div class="study-actions"><button type="button" class="button button-primary" data-action="next">
      ${session.index + 1 === session.queue.length ? "Ver resultado" : "Próxima pergunta"} ${icon("arrow")}
    </button></div>` : ""}`;
}

function renderCard(item, revealed) {
  return `<p class="eyebrow flash-side">${revealed ? "Verso · Resposta" : "Frente · Pergunta"}</p>
    ${revealed ? `<h1 id="screen-title" class="flash-context" tabindex="-1">${item.front}</h1>
      <p class="flash-back" id="card-response" tabindex="-1">${item.back}</p>
      <div class="flash-source"><p class="source-label">Material de origem</p>${sourceLink(item.source)}</div>
      <div class="study-actions flash-actions">
        <button type="button" class="button button-outline" data-action="review">${icon("repeat")} Revisar depois</button>
        <button type="button" class="button button-primary" data-action="known">${icon("check")} Já sei</button>
      </div>` : `<h1 id="screen-title" tabindex="-1">${item.front}</h1>
        <p class="flash-hint">Pense na sua resposta antes de virar.</p>
        <div class="study-actions flash-actions">
          <button type="button" class="button button-primary" data-action="flip">${icon("repeat")} Virar cartão</button>
        </div>`}`;
}

function advance() {
  session.index += 1;
  session.revealed = false;
  saveSession();
  renderStudy();
  window.scrollTo(0, 0);
  placeFocus("#screen-title");
}

function renderResult() {
  const { mode: activeMode, queue, answers } = session;
  const isQuiz = activeMode === "quiz";
  const correct = queue.filter(entry => isQuiz ? entry.options[answers[entry.id]] === byId[entry.id].correct : answers[entry.id] === true).length;
  const reviewCount = queue.length - correct;
  const status = isQuiz ? "respostas certas" : "cartões marcados como aprendidos";
  screen.innerHTML = `<section class="study">
    <a class="back-link" href="#trilhas">${icon("left")} Trilhas</a>
    <div class="study-panel result-panel">
      <span class="result-icon">${icon(isQuiz ? "quiz" : "cards")}</span>
      <h1 id="screen-title" tabindex="-1">Sessão concluída<span class="accent">.</span></h1>
      <p class="result-score">${correct}<span> / ${queue.length}</span></p>
      <p class="result-caption">${status}</p>
      ${reviewCount ? `<p class="result-review">${reviewCount} ${itemName(activeMode, reviewCount)} para revisar.</p>` : ""}
      <div class="result-actions">
        ${reviewCount ? `<button type="button" class="button button-primary" data-action="review-session">${icon("repeat")} Revisar esta sessão</button>`
          : `<button type="button" class="button button-primary" data-action="restart">Nova sessão ${icon("arrow")}</button>`}
        <a class="button button-outline" href="#trilhas">Escolher trilha</a>
      </div>
      <a class="text-link" href="#progresso">Ver meu progresso ${icon("arrow")}</a>
    </div>
  </section>`;
}

function renderProgress() {
  document.title = "Meu progresso · Startup em Campo";
  const accomplishments = (activeMode, topic) => exercises.filter(item =>
    (!topic || item.topic === topic) && progress[activeMode][item.id]?.accomplished).length;
  screen.innerHTML = `<section class="subpage">
    <a class="back-link" href="#trilhas">${icon("left")} Trilhas</a>
    <h1 id="screen-title" tabindex="-1">Meu progresso<span class="accent">.</span></h1>
    <p class="page-description">Seu progresso fica salvo neste navegador.</p>
    <div class="progress-summary">
      ${Object.keys(modes).map(activeMode => {
        const count = reviewItems(activeMode).length;
        return `<article class="progress-summary-card">
          <span class="topic-icon tone-${activeMode === "quiz" ? "blue" : "orange"}">${icon(activeMode)}</span>
          <h2>${modes[activeMode]}</h2>
          <strong>${accomplishments(activeMode)} <small>/ ${exercises.length}</small></strong>
          <p>${activeMode === "quiz" ? "Perguntas acertadas" : "Flashcards aprendidos"}</p>
          ${count ? `<button type="button" class="button button-outline" data-review-mode="${activeMode}">${icon("repeat")} Revisar ${count} ${itemName(activeMode, count)}</button>` : "<p class='empty-review'>Nenhum item para revisar</p>"}
        </article>`;
      }).join("")}
    </div>
    <h2 class="subheading">Por trilha</h2>
    <div class="progress-list">
      ${topics.map(topic => `<article class="progress-row">
        <div class="progress-topic"><span class="topic-icon tone-${topic.tone}">${icon(topic.icon)}</span><h3>${topic.title}</h3></div>
        ${Object.keys(modes).map(activeMode => `<div class="progress-metric">
          <span>${modes[activeMode]}</span><strong>${accomplishments(activeMode, topic.id)}/${counts[topic.id]}</strong>
          <progress aria-label="${modes[activeMode]} em ${topic.title}" value="${accomplishments(activeMode, topic.id)}" max="${counts[topic.id]}"></progress>
        </div>`).join("")}
      </article>`).join("")}
    </div>
  </section>`;
}

function renderSources() {
  document.title = "Fontes e créditos · Startup em Campo";
  const sourceGroups = [
    { label: "Ensaios de Paul Graham", ids: Object.keys(sources).filter(id => sources[id].author === "Paul Graham") },
    { label: "Startup School e outros materiais da Y Combinator", ids: Object.keys(sources).filter(id => sources[id].author !== "Paul Graham") },
  ];
  screen.innerHTML = `<section class="subpage">
    <a class="back-link" href="#trilhas">${icon("left")} Trilhas</a>
    <h1 id="screen-title" tabindex="-1">Fontes e créditos<span class="accent">.</span></h1>
    <p class="page-description">Os cenários, as perguntas e os flashcards são exercícios originais em português. Cada explicação indica o ensaio, a aula ou o guia que inspirou o exercício.</p>
    <div class="sources-grid">
      ${sourceGroups.map(group => `<section class="source-group"><h2>${group.label}</h2>
        <ul>${group.ids.map(id => `<li>${sourceLink(id)}</li>`).join("")}</ul></section>`).join("")}
    </div>
  </section>`;
}

document.querySelectorAll("[data-icon]").forEach(element => {
  element.innerHTML = icon(element.dataset.icon);
});
document.querySelectorAll("[data-mode]").forEach(button => button.addEventListener("click", () => {
  mode = button.dataset.mode;
  updateHome();
}));
document.querySelectorAll("[data-size]").forEach(button => button.addEventListener("click", () => {
  size = button.dataset.size;
  updateHome();
}));
$("#topic-grid").addEventListener("click", event => {
  const topic = event.target.closest("[data-topic]")?.dataset.topic;
  if (topic) start(mode, topic, size);
});
$("#quick-start").addEventListener("click", () => start("quiz", "todas", "5"));
$("#mixed-start").addEventListener("click", () => start(mode, "todas", size));

screen.addEventListener("click", event => {
  const control = event.target.closest("button");
  if (!control) return;
  const { answer, action, reviewMode } = control.dataset;
  if (reviewMode) {
    start(reviewMode, "revisao", "all");
    return;
  }
  if (!session) return;
  const current = session.queue[session.index];
  if (answer !== undefined && current && !Object.hasOwn(session.answers, current.id)) {
    session.answers[current.id] = Number(answer);
    recordAnswer(current.id, current.options[answer] === byId[current.id].correct);
    saveSession();
    renderStudy();
    placeFocus("#answer-feedback", true);
    return;
  }
  switch (action) {
    case "next":
      advance();
      break;
    case "flip":
      session.revealed = true;
      saveSession();
      renderStudy();
      placeFocus("#card-response", true);
      break;
    case "known":
    case "review":
      session.answers[current.id] = action === "known";
      recordAnswer(current.id, session.answers[current.id]);
      advance();
      break;
    case "restart":
      start(session.mode, session.topic === "revisao" ? "todas" : session.topic, session.length);
      break;
    case "review-session": {
      const items = session.queue.filter(entry => session.mode === "quiz"
        ? entry.options[session.answers[entry.id]] !== byId[entry.id].correct
        : session.answers[entry.id] === false).map(entry => byId[entry.id]);
      start(session.mode, "revisao", "all", items);
      break;
    }
  }
});

window.addEventListener("hashchange", () => showRoute());
updateHome();
showRoute({ initial: true });
