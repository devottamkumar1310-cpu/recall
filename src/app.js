const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  ic = (n) => (n ? '<i data-lucide="' + n + '"></i>' : ""),
  btn = (label, action, icon = "", cls = "", attr = "") =>
    `<button class="${cls}" onclick="${action}" ${attr}>${ic(icon)}${label}</button>`,
  icon = (name, action, title, cl = "") =>
    btn(
      "",
      action,
      name,
      "icon " + cl,
      `aria-label="${title}" title="${title}"`,
    ),
  colors = ["#dfd7ff", "#c5e8dc", "#ffdbc1", "#d9eafa"],
  symbols = ["brain", "chart-no-axes-column", "network", "book-open"],
  day = (n = 0) => {
    let t = new Date();
    t.setDate(t.getDate() + n);
    return new Date(+t - t.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
  };
const demo = (name, rows) => ({
  name,
  date: "",
  sample: true,
  cards: rows.split("|").map((s) => {
    let [topic, q, a] = s.split("~");
    return { topic, q, a, source: a, ref: "Sample notes" };
  }),
});
let state = {
    id: 0,
    sets: [
      demo(
        "Machine Learning",
        "Supervised Learning~What is the difference between classification and regression?~Classification predicts a category, such as pass or fail. Regression predicts a numeric quantity, such as an exam score.|Supervised Learning~What information does supervised learning need?~Training examples paired with known target values.|Supervised Learning~How does k-NN classify a new point?~It uses a vote among the k nearest training examples under a chosen distance metric.|Decision Trees~How is information gain calculated?~Subtract the weighted average entropy of the child nodes from the entropy of the parent.|Decision Trees~When is Gini impurity zero?~When all samples in a node belong to one class.|Naive Bayes~What is the naive assumption?~Features are conditionally independent given the class.|Naive Bayes~Why use Laplace smoothing?~It adds a pseudo-count to prevent unseen categories from forcing a likelihood to zero.|Naive Bayes~What does Gaussian Naive Bayes assume?~Each continuous feature follows a normal distribution within each class.|Evaluation~What does precision measure?~The fraction of positive predictions that are correct. TP / (TP + FP).|Evaluation~What does recall measure?~The fraction of actual positives that are detected. TP / (TP + FN).|Evaluation~What is the F1 score?~The harmonic mean of precision and recall, 2PR / (P + R) when P + R is positive.|Evaluation~Why use a held-out test set?~To estimate performance on unseen examples without using those examples for tuning.",
      ),
      demo(
        "Statistics",
        "Probability~What does a CDF represent?~F(x) = P(X ≤ x).|Probability~How do you compute P(a < X ≤ b)?~F(b) − F(a).|Estimation~What is an unbiased estimator?~Its expected value equals the parameter being estimated.",
      ),
      demo(
        "Algorithms",
        "Graphs~Which traversal finds shortest paths in unweighted graphs?~Breadth-first search explores vertices in layers of increasing distance.|Graphs~When is Dijkstra’s algorithm guaranteed to work?~When all edge weights are nonnegative.|Sorting~What is the worst-case runtime of merge sort?~Θ(n log n) for standard merge sort.",
      ),
    ],
  },
  mode = 0,
  filter = 0,
  back = false,
  deck,
  list,
  index = 0,
  card,
  dlg = $("dialog");
function save() {
  try {
    persist();
  } catch {
    alert("Browser storage full. Changes are temporary. Try a smaller file.");
  }
}
function selectDeck(id, f = 0) {
  state.id = id;
  mode = 0;
  filter = f;
  list = null;
  back = false;
  $("aside").classList.remove("open");
  render();
}
function due(c) {
  return !c.due || c.due <= day();
}
function render() {
  if (!deck || deck !== state.sets[state.id]) window.scrollTo(0, 0);
  deck = state.sets[state.id];
  let cards = deck.cards,
    days = deck.date
      ? Math.round((Date.parse(deck.date) - Date.parse(day())) / 86400000)
      : null;
  if (!list) {
    list = cards.filter((c) => [true, due(c), c.star, c.level === 0][filter]);
    index = filter ? 0 : Math.max(0, list.indexOf(cards[deck.pos || 0]));
  }
  card = list[index];
  if (card && !filter) deck.pos = cards.indexOf(card);
  save();
  $("aside").innerHTML =
    `<div class="brand"><svg viewBox="0 0 40 40" fill="#ff693b"><rect x="3" y="8" height="27" width="21" rx="5" transform="rotate(-17 13 21)"/><rect x="14" y="4" height="30" width="23" rx="5" transform="rotate(10 25 19)" stroke="#f6f6f1" stroke-width="2.5"/><path d="M27 10l1.6 5 4.4 2-5 1.5-2.5 5-1-5-4.5-2 5-1.5Z" fill="white"/></svg>Recall</div>${btn("Study sets", "allSets()", "layers")}${btn("Bookmarks", "bookmarks()", "bookmark")}${btn("Exam planner", "plan()", "calendar-days")}${btn("Backups", "backup()", "cloud-download")}${subjectNav()}${btn("New study set", "upload()", "plus", "muted")}<br><button class="row person" onclick="accountView()"><span class="avatar">${ic(account ? "cloud" : "user-round")}</span><span><b>${account ? "My account" : "Sign in to sync"}</b><br><small id=syncLabel>${esc(syncLabel)}</small></span></button>`;
  $("main").innerHTML =
    `<header><div class="row">${icon("menu", "$('aside').classList.add('open')", "Menu", "mobile")}<span class="desktop muted">${mode === 4 ? "Subjects" : esc(deck.subject || "Study sets")}　 / </span><b class="truncate">${esc(mode === 4 ? deck.subject : deck.name)}</b></div><div class=row>${mode === 4 ? "" : btn("AI questions", "aiView()", "sparkles", "outline")}${btn("Upload notes", "upload()", "upload", "dark")}</div></header><section>${mode === 4 ? overview() : topicPicker() + `<div class="row between wrap"><h1>${esc(deck.name)}</h1><div class="row">${btn(days === null ? "Set exam date" : days < 0 ? "Exam passed" : days === 0 ? "Exam today" : days + " day" + (days === 1 ? "" : "s") + " to exam", "plan()", "calendar-days", "date")}${icon("ellipsis", "settings()", "Set options")}</div></div><nav>${["Flashcards", "Mind map", "Mock test", "Notes"].map((t, i) => btn(t, "mode=" + i + ";render()", ["layers", "workflow", "clipboard-check", "notebook-text"][i], mode === i ? "on" : "")).join("")}</nav>${mode === 0 ? study() : mode === 1 ? (deck.subject ? topicMap() : mapView()) : mode === 2 ? tests() : notes()}`}</section>`;
  lucide.createIcons();
}
const art = `<svg class="art" viewBox="0 0 900 170" fill="none" stroke="#454683" stroke-width="1.35" stroke-linejoin="round"><circle cx="775" cy="104" r="45" fill="#ff9352" stroke="none"/><path d="M0 95Q24 86 48 102T115 121Q176 116 214 146L297 170H0M525 170L608 131L627 135L685 94L744 123L812 78L840 100L900 65V170" fill="#c5c8ff"/><path d="M600 170L671 130L699 137L763 90L786 110L836 48L900 107V170Z" fill="#abaaed"/><path d="M836 48L820 93L827 88L803 132L865 84L900 107L836 48M763 90L751 121L758 116L732 148L786 110Z" fill="#f7f6ff"/><path d="M836 48V10M836 11Q849 6 866 15L857 21L865 29Q847 21 836 26Z" fill="#ff6738"/><path d="M0 113Q81 103 160 149Q259 133 356 170H0M650 170Q746 143 822 148Q871 121 900 126V170" fill="#b4bbf4"/><path d="M90 118Q142 75 186 126T347 158M510 163Q600 160 658 126T757 75T832 48" stroke-dasharray="5 6"/><path d="M50 80q7 -3 11 4q1 -8 9 -9M79 65q6 -3 10 3q1 -6 7 -7M680 69q6 -2 10 4q2 -7 9 -7"/><g fill="#484c84">${[12, 31, 48, 106, 875, 890, 857].map((x, i) => `<path transform="translate(${x},${137 + (i % 3) * 7}) scale(${1 - (i % 3) * 0.18})" d="M0 10V-34L-6 -21H-3L-10 -10H-5L-13 2H13L5 -10H10L3 -21H6L0 -34"/>`).join("")}</g></svg>`;
function study() {
  return (
    `<div class="row between"><div class="row"><b>${list.length ? index + 1 : 0} <span class="muted">/ ${list.length} cards</span></b>${icon("shuffle", "shuffle()", "Shuffle")}</div><div class="row"><select aria-label="Filter cards" onchange="selectDeck(state.id,+this.value)">${["All cards", "Due today", "Bookmarked", "Missed"].map((s, i) => "<option " + (i === filter ? "selected" : "") + ' value="' + i + '">' + s + "</option>").join("")}</select>${icon("plus", "edit(true)", "Add card", "outline")}</div></div><div class="progress"><div style="width:${list.length ? ((index + 1) * 100) / list.length : 0}%"></div></div>` +
    (!card
      ? '<div class="box">No cards in this view. Choose All cards or add a card.</div>'
      : `
<div class="card ${back ? "answer" : ""}" onclick="flip()"><div class="tools row between" onclick="event.stopPropagation()"><span class="tag">${esc(card.topic)}</span><div>${icon("pencil", "edit()", "Edit card")}${icon("bookmark", "card.star=!card.star;render()", "Bookmark", card.star ? "saved" : "")}</div></div><div class="q" style="${(back ? card.a : card.q).length > 140 ? "font:500 19px/1.5 DM" : ""}">${esc(back ? card.a : card.q)}</div>${back ? "" : art}${btn(back ? "Show question" : "Flip card", "event.stopPropagation();flip()", "rotate-ccw", "flip")}</div>
<div class="row center controls">${btn("", "move(-1)", "chevron-left", "outline round", 'aria-label="Previous card" ' + (index ? "" : "disabled"))}${back ? btn("Again", "rate(0)", "", "", 'style="background:#ffded2"') + btn("Hard", "rate(1)", "", "", 'style="background:#ffedb0"') + btn("Got it", "rate(2)", "", "", 'style="background:#c9ebd5"') : btn("View source", "source()", "book-open", "muted")}${btn("", "move(1)", "chevron-right", "outline round", 'aria-label="Next card"')}</div><div class="center row muted">${back ? btn("View source", "source()", "book-open") : '<small class="desktop">Space to flip　 ·　 ← → to navigate　 ·　 B to bookmark</small>'}</div>`)
  );
}
function flip() {
  if (card) {
    back = !back;
    render();
  }
}
function move(n) {
  if (index + n < 0) return;
  if (index + n >= list.length) return finish();
  index += n;
  back = false;
  render();
}
function shuffle() {
  for (let i = list.length - 1; i; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  index = 0;
  back = false;
  render();
}
function rate(n) {
  card.level = n;
  card.due = day(n === 0 ? 0 : n === 1 ? 1 : 3);
  if (deck.date && deck.date > day() && card.due >= deck.date)
    card.due = day(
      Math.max(0, (Date.parse(deck.date) - Date.parse(day())) / 86400000 - 1),
    );
  save();
  move(1);
}
function modal(title, body) {
  dlg.className = "";
  dlg.innerHTML =
    '<div class="row between"><h2>' +
    title +
    "</h2>" +
    icon("x", "dlg.close()", "Close") +
    "</div>" +
    body;
  dlg.showModal();
  lucide.createIcons();
}
function finish() {
  modal(
    "End of deck",
    `<p>${deck.cards.filter(due).length} cards still due, including any you skipped.</p>${btn("Review due cards", "go(state.id,1)", "repeat", "dark")} ${btn("Start over", "deck.pos=0;go(state.id)")}`,
  );
}
function go(i, f) {
  dlg.close();
  selectDeck(i, f);
}
function source() {
  modal(
    "Source notes",
    '<p class="muted">' + esc(card.ref) + "</p><p>" + esc(card.source) + "</p>",
  );
}
function jump(i) {
  deck.pos = i;
  go(state.id);
}
function mapView() {
  return (
    '<div class="root">' +
    esc(deck.name) +
    "</div>" +
    [...new Set(deck.cards.map((c) => c.topic))]
      .map(
        (t, i) =>
          `<div class="branch"><strong style="background:${colors[i % 4]}">${esc(t)}</strong><div class="leaves">${deck.cards.map((c, j) => (c.topic === t ? `<details><summary>${esc(c.q)}</summary><p>${esc(c.a)}</p>${btn("Practice card", "jump(" + j + ")", "layers", "outline")}</details>` : "")).join("")}</div></div>`,
      )
      .join("")
  );
}
function notes() {
  return (
    deck.pages || deck.cards.map((c) => ({ ref: c.topic, text: c.source }))
  )
    .map(
      (p) =>
        '<article class="box"><b>' +
        esc(p.ref) +
        "</b><p>" +
        esc(p.text) +
        "</p></article>",
    )
    .join("");
}
function allSets() {
  modal(
    "Study sets",
    state.sets
      .map(
        (d, i) =>
          '<div class="row between box">' +
          btn(esc(d.name), "go(" + i + ")", "layers") +
          "<small>" +
          d.cards.length +
          " cards" +
          (d.sample ? " · Sample" : "") +
          "</small></div>",
      )
      .join("") + btn("New study set", "upload()", "plus", "dark"),
  );
}
function bookmarks() {
  modal(
    "Bookmarks",
    state.sets
      .flatMap((d, i) =>
        d.cards.map((c, j) =>
          c.star
            ? '<div class="box"><small>' +
              esc(d.name) +
              "</small><br>" +
              btn(
                esc(c.q),
                "state.sets[" + i + "].pos=" + j + ";go(" + i + ")",
              ) +
              "</div>"
            : "",
        ),
      )
      .join("") || "<p>Use the bookmark on a card to save it here.</p>",
  );
}
function plan() {
  let n = Math.round((Date.parse(deck.date) - Date.parse(day())) / 86400000),
    left = deck.cards.filter((c) => c.level == null).length;
  modal(
    "Exam planner",
    "<p>" +
      esc(deck.name) +
      '</p><label>Exam date<input type=date id=date value="' +
      deck.date +
      '" onchange="deck.date=this.value;render();plan()"></label>' +
      (n > 0
        ? `<p>Cover ${Math.ceil(left / Math.max(1, n - 2))} new cards per day. Keep the last two days for recall.</p>` +
          Array.from({ length: Math.min(n, 7) }, (_, i) => {
            let k = Math.min(n, 7) - i;
            return (
              '<div class="box"><b>' +
              day(n - k) +
              "</b>　" +
              (k === 1
                ? "Quick review of bookmarks and misses"
                : k === 2
                  ? "Shuffle and test the full set"
                  : "Learn new cards and repeat due cards") +
              "</div>"
            );
          }).join("")
        : "<p>Choose a future date for your final week plan.</p>") +
      btn(
        "Study due cards (" + deck.cards.filter(due).length + ")",
        "go(state.id,1)",
        "layers",
        "dark",
      ),
  );
}
function settings() {
  modal(
    "Study set options",
    '<label>Name<input id=name maxlength=70 value="' +
      esc(deck.name) +
      '"></label>' +
      btn("Save", "rename()", "", "dark") +
      (state.sets.length > 1
        ? btn("Delete set", "removeSet()", "trash-2")
        : ""),
  );
}
function rename() {
  deck.name = $("#name").value.trim() || deck.name;
  dlg.close();
  render();
}
function removeSet() {
  if (confirm("Delete this set, notes and test history?")) {
    state.sets.splice(state.id, 1);
    go(0);
  }
}
function edit(add = false) {
  let c = add ? {} : card;
  modal(
    add ? "New card" : "Edit card",
    `<form id=edit><label>Topic<input required id=t value="${esc(c.topic || "General")}"></label><label>Question<textarea required id=q>${esc(c.q || "")}</textarea></label><label>Answer<textarea required id=a>${esc(c.a || "")}</textarea></label><button class=dark>Save card</button>${!add && deck.cards.length > 1 ? '<button type=button onclick="removeCard()">Delete card</button>' : ""}</form>`,
  );
  $("#edit").onsubmit = (e) => {
    e.preventDefault();
    Object.assign(c, {
      topic: $("#t").value,
      q: $("#q").value,
      a: $("#a").value,
    });
    if (add)
      deck.cards.push(Object.assign(c, { source: c.a, ref: "Manual card" }));
    jump(deck.cards.indexOf(c));
  };
}
function removeCard() {
  if (confirm("Delete this card?")) {
    deck.cards.splice(deck.cards.indexOf(card), 1);
    jump(0);
  }
}
function upload(addToSubject = false) {
  modal(
    "Upload notes",
    `<form id=import><p>${account ? "Notes and progress sync to your private account." : "Notes and progress stay in this browser."}</p><label>Organize as<select id=organization onchange="document.getElementById('outlineFields').hidden=this.value==='one'"><option value=subject>Subject with separate topics</option><option value=one>One flashcard deck</option></select></label><div id=outlineFields><small>Use one file per topic, or put # Topic name above each section. For plain headings, list them below exactly as written in your notes.</small><label>Syllabus headings (optional)<textarea id=outline placeholder="Linear regression&#10;Decision trees&#10;Clustering"></textarea></label></div><label>Choose files<input type=file multiple id=file accept=".pdf,.pptx,.docx,.txt,.md"></label><small>Text PDFs, PPTX, DOCX, TXT or Markdown. Scans need OCR first.</small><label>Or paste notes<textarea id=paste placeholder="Precision: The fraction of positive predictions that are correct."></textarea></label><label>Subject or deck name<input id=title value="${addToSubject ? esc(deck.subject) : ""}" placeholder="e.g. Probability" maxlength=70></label><label>Exam date (optional)<input id=exam type=date></label><p id=status role=status></p><button id=make class=dark>Continue</button></form>`,
  );
  $("#file").onchange = () => {
    if (!$("#title").value)
      $("#title").value =
        $("#file").files[0]?.name.replace(/\.[^.]+$/, "") || "";
  };
  $("#import").onsubmit = async (e) => {
    e.preventDefault();
    let form = e.target,
      msg = $("#status"),
      make = $("#make"),
      pages = [],
      files = [...$("#file").files],
      paste = $("#paste").value.trim(),
      name = $("#title").value.trim() || "My notes",
      date = $("#exam").value;
    make.disabled = true;
    try {
      for (let f of files) {
        msg.textContent = "Reading " + f.name;
        pages.push(...(await extract(f)));
      }
      if (paste) pages.push({ ref: "Pasted notes", text: paste });
      if (!form.isConnected || !dlg.open) return;
      if ($("#organization").value === "subject")
        return previewTopics(
          pages,
          name,
          date || state.sets.find((x) => x.subject === name)?.date || "",
          $("#outline").value,
        );
      let cards = generate(pages);
      if (!cards.length)
        throw Error(
          "No readable statements found. Paste text or use Term: definition on separate lines.",
        );
      let d = { name, date, pages, cards };
      if (
        JSON.stringify({ ...state, sets: [...state.sets, d] }).length > 2450000
      )
        throw Error(
          "Too much text for browser storage. Try a shorter chapter.",
        );
      state.sets.push(d);
      go(state.sets.length - 1);
      let skipped = pages.filter((p) => !p.text.trim()).length;
      if (skipped)
        modal(
          "Import summary",
          "<p>" +
            skipped +
            " pages or slides contained no readable text. Check Notes for missing content.</p>",
        );
    } catch (err) {
      msg.textContent = err.message;
      make.disabled = false;
    }
  };
}
async function extract(f) {
  let ref = f.name,
    buf = await f.arrayBuffer(),
    dec = new TextDecoder();
  if (/\.pdf$/i.test(ref)) {
    let pdf = await import("./pdf.min.mjs");
    pdf.GlobalWorkerOptions.workerSrc = "./pdf.worker.min.mjs";
    let doc = await pdf.getDocument({ data: buf, isEvalSupported: false })
        .promise,
      arr = [];
    for (let i = 1; i <= doc.numPages; i++) {
      let page = await doc.getPage(i),
        items = (await page.getTextContent()).items,
        y,
        text = "";
      for (let a of items) {
        if (!a.str) continue;
        let h = a.transform[5];
        text += (y != null && Math.abs(h - y) > 4 ? "\n" : " ") + a.str;
        y = h;
      }
      arr.push({ ref: ref + " · Page " + i, text: text.trim() });
    }
    await doc.destroy();
    return arr;
  }
  if (/\.(pptx|docx)$/i.test(ref)) {
    let files = fflate.unzipSync(new Uint8Array(buf), {
      filter: (x) =>
        /^(ppt\/slides\/slide\d+|word\/document)\.xml$/.test(x.name) &&
        x.originalSize < 8000000,
    });
    return Object.keys(files)
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
      .map((k) => {
        let xml = new DOMParser().parseFromString(
          dec.decode(files[k]),
          "application/xml",
        );
        return {
          ref:
            ref + (k.includes("slide") ? " · Slide " + k.match(/\d+/)[0] : ""),
          text: [...xml.getElementsByTagNameNS("*", "p")]
            .map((p) =>
              [...p.getElementsByTagNameNS("*", "t")]
                .map((t) => t.textContent)
                .join(""),
            )
            .join("\n"),
        };
      });
  }
  if (!/\.(txt|md)$/i.test(ref))
    throw Error("Unsupported file. Choose PDF, DOCX, PPTX, TXT or MD.");
  return [{ ref, text: dec.decode(buf) }];
}
function generate(pages) {
  let out = [],
    seen = new Set();
  for (let p of pages) {
    let lines = p.text
        .split(/\n+/)
        .map((l) =>
          l
            .replace(/^[\s•▪*#–-]+/, "")
            .replaceAll("**", "")
            .trim(),
        )
        .filter(Boolean),
      topic = "Key concepts";
    for (let i = 0; i < lines.length; i++) {
      let l = lines[i];
      if (/^\d+$/.test(l)) continue;
      if (
        l.length < 70 &&
        !/[.!?=:]/.test(l) &&
        l.split(" ").length <= 6 &&
        i + 1 < lines.length &&
        !/\b(is|are|means|has|uses|measures)\b/i.test(l)
      ) {
        topic = l;
        continue;
      }
      while (
        i + 1 < lines.length &&
        !/[.!?]$/.test(l) &&
        /^[a-z]/.test(lines[i + 1]) &&
        !lines[i + 1].includes(":") &&
        l.length < 450
      )
        l += " " + lines[++i];
      for (let source of l.split(/(?<=[.!?])\s+(?=[A-Z])/)) {
        if (source.length < 5 || seen.has(source.toLowerCase())) continue;
        let q,
          a,
          m = source.match(/^(.{1,75}?)(?:\s*[:=]\s*|\s+[–—-]\s+)(.{1,})$/);
        if (m) {
          q = source.includes("=")
            ? "What is the formula for " + m[1] + "?"
            : "What is " + m[1] + "?";
          a = m[2];
        } else if (source.endsWith("?") && lines[i + 1]) {
          q = source;
          a = lines[++i];
          source += "\n" + a;
        } else if (
          (m = source.match(
            /^(.{1,70}?) (is|are|means|refers to|measures|predicts|uses|represents|describes|requires|can be defined as) (.+)$/i,
          ))
        ) {
          q = /^(is|are)$/i.test(m[2])
            ? "What " + m[2] + " " + m[1] + "?"
            : m[1] + " " + m[2] + " ____";
          a = m[3];
        } else {
          let terms = Array.from(
            source.matchAll(/\b(?:[A-Z]{2,}|\d+(?:\.\d+)?|[\p{L}]{4,})\b/gu),
          )
            .filter(
              (m) =>
                !/^(this|that|with|from|have|these|their|which|when|there|will|they|into|about|where|than|more|between)$/i.test(
                  m[0],
                ),
            )
            .sort((a, b) => b[0].length - a[0].length);
          if (!terms.length || source.split(/\s+/).length < 3) continue;
          a = terms[0][0];
          q = source.replaceAll(a, "____");
        }
        seen.add(source.toLowerCase());
        out.push({
          q,
          a,
          topic:
            topic === "Key concepts" ? m?.[1]?.slice(0, 42) || p.ref : topic,
          source,
          ref: p.ref,
        });
      }
    }
  }
  return out;
}
document.addEventListener("keydown", (e) => {
  if (
    dlg.open ||
    mode ||
    !card ||
    e.target.matches("input,textarea,select,button")
  )
    return;
  if (e.key === " ") {
    e.preventDefault();
    flip();
  }
  if (e.key === "ArrowRight") move(1);
  if (e.key === "ArrowLeft") move(-1);
  if (e.key.toLowerCase() === "b") {
    card.star = !card.star;
    render();
  }
});
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest("main") && !e.target.closest(".mobile"))
      $("aside").classList.remove("open");
  },
  true,
);
boot();
