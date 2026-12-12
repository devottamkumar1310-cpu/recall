let timer;
function mix(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function norm(s) {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}
function unique(cards, key) {
  return [...new Map(cards.map((c) => [norm(c[key]), c])).values()];
}
function questions(cards, count, mc) {
  let pool = unique(cards, "q");
  return mix(pool)
    .slice(0, count)
    .map((c) => {
      let options = [];
      if (mc) {
        let others = unique(
          pool.filter((x) => norm(x.a) !== norm(c.a)),
          "a",
        );
        let same = mix(others.filter((x) => x.topic === c.topic)),
          rest = mix(others.filter((x) => x.topic !== c.topic));
        options = mix([
          c.a,
          ...same
            .concat(rest)
            .slice(0, 3)
            .map((x) => x.a),
        ]);
      }
      return {
        q: c.q,
        a: c.a,
        topic: c.topic,
        ref: c.ref,
        source: c.source,
        options,
        response: "",
      };
    });
}
function tests() {
  let initial = deck.paper ? scoped().filter((c) => !c.variant) : scoped(),
    n = deck.paper ? initial.length : unique(initial, "q").length,
    can = unique(initial, "a").length >= 2,
    history = deck.history || [],
    run = deck.run;
  return (
    paperControls() +
    ((run
      ? `<div class="panel"><h2>Test in progress</h2><p>${run.items.filter((x) => x.response.trim()).length} of ${run.items.length} answered</p>${btn(run.submitted ? "Finish marking" : run.deadline && run.deadline <= Date.now() ? "Time expired · Review" : "Resume test", "showTest()", "play", "dark")} ${btn("Discard", "discard()", "trash-2")}</div>`
      : `
<div class="panel"><div class="row between wrap"><h2>Build a mock test</h2><span class="tag" id=available>${n} available questions</span></div><p class="muted">Practice a random selection from this study set. Review your answers and the original notes after submission.</p>
<form onsubmit="event.preventDefault();startTest()"><div class="grid">
<label>Question type<select id=kind onchange="hint()">${deck.paper ? "<option value=original selected>As uploaded</option>" : ""}${deck.paper ? "" : "<option value=mc " + (can ? "" : "disabled") + ">Multiple choice</option>"}<option value=written ${can || deck.paper ? "" : "selected"}>Written recall</option></select></label>
<label>Questions<input id=count type=number required min=1 max=${n} value=${deck.paper ? n : Math.min(10, n)}></label>
<label>Time limit<select id=minutes><option value=0>Untimed</option>${[5, 10, 15, 30, 60, 90].map((x) => "<option " + (x === 10 ? "selected" : "") + ' value="' + x + '">' + x + " minutes</option>").join("")}</select></label>
<label>Question pool<select id=pool onchange="poolChange()">${deck.paper ? "<option value=paper>Original paper</option><option value=related>Matched practice from notes</option><option value=variants>Approved AI drafts</option>" : deck.subject && bankForTopic().length && !scope ? "<option value=all>All cards</option><option value=linked>Assignment & quiz questions</option>" : "<option value=all>All cards</option>"}<option value=star>Bookmarks</option><option value=miss>Missed cards</option></select></label></div>
<p class="muted" id=hint>${deck.paper ? "Original choices are preserved. Mark written or unkeyed answers yourself." : can ? "Options come from other cards. Choose the closest match." : "Write your answers and mark them against the notes. Multiple choice needs two distinct answers."}</p><button class=dark id=start>Start mock test</button></form></div>`) +
      `<div class="panel"><h2>Test history</h2><small>Detailed answers are kept for the five most recent attempts.</small>${history.length ? history.map((r, i) => `<div class="row between history wrap"><div><b>${r.score}/${r.total} · ${Math.round((100 * r.score) / r.total)}%</b><br><small>${new Date(r.time).toLocaleString()} · ${r.original ? "Original paper" : r.mc ? "Multiple choice" : "Written recall"}</small></div>${r.items ? btn("Review", "review(" + i + ")", "book-open", "outline") : "<small>Score saved</small>"}</div>`).join("") : '<p class="muted">Your scores will appear here after your first test.</p>'}</div>`)
  );
}
function poolCards() {
  const k = $("#pool").value,
    cards = scoped();
  if (k === "linked") return bankForTopic();
  if (k === "related")
    return relatedQuestions(
      cards.filter((c) => !c.variant),
      members(),
    );
  if (k === "paper") return cards.filter((c) => !c.variant);
  if (k === "variants") return cards.filter((c) => c.variant);
  return cards.filter(
    (c) => k === "all" || (k === "star" ? c.star : c.level === 0),
  );
}
function hint() {
  $("#hint").textContent =
    $("#kind").value === "original"
      ? "Original choices are preserved. Self-mark written answers and missing keys."
      : $("#kind").value === "mc"
        ? "Choices are drawn from this question pool."
        : "Compare your written response with the reference answer.";
}
function poolChange() {
  let pool = poolCards(),
    n = pool.some((c) => Array.isArray(c.options))
      ? pool.length
      : unique(pool, "q").length,
    can = unique(pool, "a").length >= 2 && !pool.some((x) => x.unkeyed);
  let exact = pool.some((c) => Array.isArray(c.options));
  $("#kind").innerHTML = exact
    ? "<option value=original>As uploaded</option><option value=written>Written recall</option>"
    : (can ? "<option value=mc>Multiple choice</option>" : "") +
      "<option value=written>Written recall</option>";
  $("#available").textContent = n + " available questions";
  $("#count").max = n;
  $("#count").value = exact ? n : Math.min(10, n);
  $("#start").disabled = !n;
  hint();
  if (!n)
    $("#hint").textContent =
      "No matching questions yet. Add notes, review topic matches or choose another pool.";
}
function paperItems(pool, count, original) {
  return pool
    .slice(0, count)
    .map((c) => ({
      ...c,
      options: original ? [...(c.options || [])] : [],
      response: "",
      correct: undefined,
    }));
}
function startTest(redo) {
  let mc = redo ? redo.mc : $("#kind").value === "mc",
    min = redo ? 0 : +$("#minutes").value;
  let items = redo
    ? mix(redo.items.filter((x) => !x.correct)).map((x) => ({
        ...x,
        options: redo.original ? x.options : mix(x.options),
        response: "",
        correct: undefined,
      }))
    : $("#kind").value === "original" ||
        poolCards().some((c) => Array.isArray(c.options))
      ? paperItems(
          poolCards(),
          +$("#count").value,
          $("#kind").value === "original",
        )
      : questions(poolCards(), +$("#count").value, mc);
  if (!items.length) return;
  deck.run = {
    mc,
    original: redo ? redo.original : $("#kind").value === "original",
    items,
    i: 0,
    deadline: min ? Date.now() + 60000 * min : 0,
  };
  save();
  render();
  showTest();
}
function discard() {
  if (confirm("Discard this unfinished test?")) {
    delete deck.run;
    save();
    render();
  }
}
function testDialog(title, body) {
  modal(title, body);
  dlg.className = "test";
  dlg.scrollTop = 0;
  dlg.onclose = () => {
    clearInterval(timer);
    dlg.onclose = null;
    if (mode === 2) render();
  };
}
function tick() {
  let r = deck.run;
  if (!r || r.submitted || !dlg.open || !$("#clock")) {
    clearInterval(timer);
    return;
  }
  if (!r.deadline) return;
  let t = Math.ceil((r.deadline - Date.now()) / 1000);
  if (t <= 0) {
    submitTest(true);
    return;
  }
  $("#clock").textContent =
    Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
}
function showTest() {
  clearInterval(timer);
  let r = deck.run;
  if (r.submitted) return marking();
  if (r.deadline && Date.now() >= r.deadline) return submitTest(true);
  let x = r.items[r.i];
  testDialog(
    "Mock test",
    `<div class="row between"><p>Question ${r.i + 1} of ${r.items.length}</p><span class=clock id=clock>${r.deadline ? "" : "Untimed"}</span></div><div class=progress><div style="width:${(100 * (r.i + 1)) / r.items.length}%"></div></div><small>${esc(x.topic)}</small><h3>${esc(x.q)}</h3>
${x.options.length ? x.options.map((o, i) => btn("<b>" + String.fromCharCode(65 + i) + "</b> " + esc(o), "choose(" + i + ")", "", "option " + (x.response === o ? "chosen" : ""), 'aria-pressed="' + (x.response === o) + '"')).join("") : `<textarea aria-label="Your answer" maxlength=2500 oninput="writeResponse(this.value)" placeholder="Write your answer here…">${esc(x.response)}</textarea>`}
<div class="row wrap navigator">${r.items.map((q, i) => btn(i + 1, "testGo(" + i + ")", "", (q.response.trim() ? "filled " : "") + (i === r.i ? "current" : ""))).join("")}</div>
<div class="row between"><div class=row>${btn("Previous", "testGo(" + (r.i - 1) + ")", "", "outline", r.i ? "" : "disabled")}${r.i < r.items.length - 1 ? btn("Next", "testGo(" + (r.i + 1) + ")", "", "outline") : ""}</div>${btn("Submit test", "submitTest(false)", "", "dark")}</div><p class=muted>Closing saves your answers. A running timer continues while closed.</p>`,
  );
  if (r.deadline) {
    tick();
    if (!r.submitted) timer = setInterval(tick, 500);
  }
}
function testGo(i) {
  deck.run.i = i;
  save();
  showTest();
}
function writeResponse(v) {
  let r = deck.run;
  if (r.deadline && Date.now() >= r.deadline) return submitTest(true);
  r.items[r.i].response = v;
  save();
  document
    .querySelector(".navigator .current")
    ?.classList.toggle("filled", !!v.trim());
}
function choose(i) {
  let r = deck.run,
    x = r.items[r.i];
  writeResponse(x.response === x.options[i] ? "" : x.options[i]);
  if (deck.run && !r.submitted) showTest();
}
function submitTest(expired) {
  let r = deck.run;
  if (!r || r.submitted) return;
  let blank = r.items.filter((x) => !x.response.trim()).length;
  if (
    !expired &&
    !confirm(
      "Submit your test? " +
        blank +
        " unanswered. Unanswered questions score zero.",
    )
  )
    return;
  clearInterval(timer);
  r.submitted = true;
  r.expired = expired;
  for (let x of r.items) {
    if (!x.response.trim()) x.correct = false;
    else if (x.options.length && !x.unkeyed) x.correct = x.response === x.a;
  }
  save();
  marking();
}
function comparison(x) {
  return `<p><b>${esc(x.q)}</b></p><p>Your answer · ${esc(x.response || "Skipped")}</p><p class=ok>Expected · ${esc(x.a)}</p><details><summary>Source · ${esc(x.ref)}</summary><p>${esc(x.source)}</p></details>`;
}
function marking() {
  let r = deck.run,
    i = r.items.findIndex((x) => x.correct === undefined);
  if (i >= 0)
    return testDialog(
      "Mark your answer",
      comparison(r.items[i]) +
        btn("Missed", "markTest(" + i + ",false)", "", "outline") +
        " " +
        btn("Correct", "markTest(" + i + ",true)", "", "dark"),
    );
  for (let x of r.items) {
    let c = (
      deck.subject ? members().flatMap((d) => d.cards) : deck.cards
    ).find((c) => c.q === x.q && c.a === x.a);
    if (c && x.correct) {
      c.level = 2;
      c.due = day(3);
    }
    if (c && !x.correct) {
      c.level = 0;
      c.due = day();
    }
  }
  let result = {
    ...r,
    time: Date.now(),
    score: r.items.filter((x) => x.correct).length,
    total: r.items.length,
  };
  deck.history = [result, ...(deck.history || [])];
  for (let h of deck.history.slice(5)) delete h.items;
  delete deck.run;
  save();
  render();
  review(0);
}
function markTest(i, v) {
  deck.run.items[i].correct = v;
  save();
  marking();
}
function review(i) {
  let r = deck.history[i],
    miss = r.total - r.score;
  testDialog(
    "Test results",
    `<p class=score>${Math.round((100 * r.score) / r.total)}% · ${r.score}/${r.total}</p><p>${r.expired ? "Time expired. " : ""}${miss} missed · ${r.items.filter((x) => !x.response.trim()).length} unanswered</p>${miss && !deck.run ? btn("Retry missed questions", "startTest(deck.history[" + i + "])", "repeat", "dark") : ""}${r.items.map((x, j) => '<div class=box><b class="' + (x.correct ? "ok" : "bad") + '">' + (j + 1) + " · " + (x.correct ? "Correct" : "Missed") + "</b>" + comparison(x) + "</div>").join("")}`,
  );
}
function backup() {
  modal(
    "Study backups",
    `<p>Back up your current workspace, including notes and tests. Keep a private copy before switching devices or clearing site data.</p>${btn("Download backup", "downloadBackup()", "download", "dark")}<label>Restore from a Recall backup<input type=file accept=".json" onchange="restore(this.files[0])"></label><small>Restoring replaces all current study sets in this workspace.</small><p id=notice role=status></p>`,
  );
}
function downloadBackup() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ version: 1, state })], {
      type: "application/json",
    }),
  );
  a.download = "Recall-" + day() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function validateBackup(data) {
  const string = (x) => typeof x === "string",
    validCard = (x) =>
      x &&
      (!x.options || (Array.isArray(x.options) && x.options.every(string))) &&
      ["q", "a", "topic", "source", "ref"].every((k) => string(x[k])),
    num = (x) => Number.isSafeInteger(x) && x >= 0;
  function validTest(r) {
    return (
      typeof r.mc === "boolean" &&
      num(r.deadline) &&
      num(r.i) &&
      (!r.items ||
        (Array.isArray(r.items) &&
          r.i < r.items.length &&
          r.items.every(
            (x) =>
              validCard(x) &&
              string(x.response) &&
              Array.isArray(x.options) &&
              x.options.every(string),
          )))
    );
  }
  let s = data.state;
  if (
    data.version !== 1 ||
    !s ||
    !Array.isArray(s.sets) ||
    (s.gaps !== undefined &&
      (!Array.isArray(s.gaps) ||
        !s.gaps.every(
          (g) =>
            string(g.name) && Array.isArray(g.topics) && g.topics.every(string),
        ))) ||
    !num(s.id) ||
    s.id >= s.sets.length ||
    !s.sets.every(
      (d) =>
        string(d.name) &&
        (d.subject === undefined || string(d.subject)) &&
        string(d.date) &&
        (!d.date || /^\d{4}-\d\d-\d\d$/.test(d.date)) &&
        Array.isArray(d.cards) &&
        d.cards.length &&
        d.cards.every(validCard) &&
        (!d.pages ||
          (Array.isArray(d.pages) &&
            d.pages.every((p) => string(p.ref) && string(p.text)))) &&
        (!d.run || (d.run.items && validTest(d.run))) &&
        (!d.history ||
          (Array.isArray(d.history) &&
            d.history.every(
              (h) =>
                validTest(h) && num(h.score) && num(h.total) && num(h.time),
            ))),
    )
  )
    throw Error("Invalid backup");
  return s;
}
async function restore(file) {
  if (!file) return;
  try {
    let data = validateBackup(JSON.parse(await file.text()));
    if (
      confirm(
        "Replace all current sets with " +
          data.sets.length +
          " backed-up sets?",
      )
    ) {
      if (account && new Blob([JSON.stringify(data)]).size > 1899800)
        throw Error();
      if (!account) localStorage.recallV1 = JSON.stringify(data);
      state = data;
      const restoredIndex = state.id;
      initTopics();
      state.id = restoredIndex;
      go(state.id);
    }
  } catch {
    $("#notice").textContent =
      "Could not restore. Check the backup format and available browser space.";
  }
}
