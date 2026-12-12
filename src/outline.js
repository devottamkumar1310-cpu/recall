function initTopics() {
  state.outlineVersion = 2;
  for (const d of state.sets)
    if (d.builtin && d.subject === "Machine Learning")
      d.subject = "Machine Learning · previous example";
  mode = 5;
}
function home() {
  const names = subjects().filter((n) =>
    state.sets.some((d) => d.subject === n && !d.builtin),
  );
  return `<div class="row between wrap"><h1>My subjects</h1>${btn("New subject", "upload()", "plus", "dark")}</div>
 <p class=muted>Organize your notes by topic. Use past assignments and quizzes to build practice tests.</p>
 <div class="topics">${names
   .map((name, i) => {
     const group = state.sets.filter((d) => d.subject === name),
       topics = group.filter((d) => !d.paper);
     return `<article class="panel topic"><span class=tile style="background:${colors[i % 4]}">${ic("book-open")}</span><h3>${esc(name)}</h3><p class=muted>${topics.length} topics · ${group.length - topics.length} papers</p>${btn("Open subject", "openTopic(" + state.sets.indexOf(group[0]) + ",4)", "layers", "outline")}</article>`;
   })
   .join("")}</div>
 ${names.length ? "" : `<div class="panel welcome"><span class=tile>${ic("notebook-text")}</span><h2>Start with your course notes</h2><p>Upload a chapter, slides or a whole course. Review the topic tree, then study each branch with cards, a map and a mock test.</p>${btn("Upload notes", "upload()", "upload", "dark")} ${btn("Import a quiz or assignment", "upload(false,true)", "clipboard-check", "outline")}</div>`}
 ${names.length ? btn("Import assignment or quiz", "upload(false,true)", "clipboard-check", "outline") : ""}
 ${state.sets.some((x) => x.builtin || x.sample) ? "<p>" + btn("Browse saved examples", "allSets()", "library", "muted") + "</p>" : ""}`;
}
function goHome() {
  mode = 5;
  dlg.close();
  $("aside").classList.remove("open");
  render();
  window.scrollTo(0, 0);
}
function subtopics(d = deck) {
  return [...new Set(d.cards.map((c) => c.topic))];
}
let scope = "";
function scoped() {
  return scope ? deck.cards.filter((c) => c.topic === scope) : deck.cards;
}
function pickBranch(value) {
  scope = value;
  list = null;
  index = 0;
  filter = 0;
  back = false;
  render();
}
function branchPicker() {
  if (!deck.subject) return "";
  return (
    '<div class="row wrap branchPicker"><label for=branchFilter>Subtopic</label><select id=branchFilter onchange="pickBranch(this.value)"><option value="">All subtopics</option>' +
    subtopics()
      .map(
        (t) =>
          "<option " +
          (t === scope ? "selected" : "") +
          ' value="' +
          esc(t) +
          '">' +
          esc(t) +
          "</option>",
      )
      .join("") +
    "</select><small>" +
    scoped().length +
    " cards</small></div>"
  );
}
function upload(add = false, paper = false) {
  let current = add ? deck.subject : "";
  modal(
    "Add course material",
    `<form id=import>
 <label>Subject<input id=title list=subjectList required maxlength=100 placeholder="e.g. Financial Economics" value="${esc(current)}"></label>
 <datalist id=subjectList>${subjects()
   .map((n) => '<option value="' + esc(n) + '"></option>')
   .join("")}</datalist>
 <label>Material<select id=material onchange="changeMaterial()"><option value=notes>Lecture notes or slides</option><option value=assignment ${paper ? "selected" : ""}>Assignment</option><option value=quiz>Quiz or previous exam</option></select></label>
 <div id=noteFields><label>Optional syllabus headings<textarea id=outline placeholder="One topic per line. Indent subtopics with two spaces."></textarea></label></div>
 <div id=paperFields><label>Paper title<input id=paperTitle placeholder="e.g. Week 3 quiz"></label><small>Use numbered questions, options A–F and “Answer: B” or a numbered answer key. Review the extracted questions before saving.</small></div>
 <label>Choose files<input type=file multiple id=file accept=".pdf,.pptx,.docx,.txt,.md"></label><small>Text PDFs, PowerPoint, Word, Markdown and TXT. Scanned images need OCR.</small>
 <label>Or paste text<textarea id=paste></textarea></label>
 <label>Exam date (optional)<input id=exam type=date></label><p id=status role=status></p><button id=make class=dark>Review import</button></form>`,
  );
  changeMaterial();
  $("#import").onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target,
      msg = $("#status"),
      make = $("#make"),
      files = [...$("#file").files],
      paste = $("#paste").value.trim(),
      raw = $("#title").value.trim(),
      name = subjects().find((n) => norm(n) === norm(raw)) || raw,
      kind = $("#material").value,
      outline = $("#outline").value,
      date =
        $("#exam").value ||
        state.sets.find((d) => d.subject === name)?.date ||
        "",
      label =
        $("#paperTitle").value.trim() ||
        files[0]?.name.replace(/\.[^.]+$/, "") ||
        (kind === "quiz" ? "Quiz" : "Assignment");
    if (!name) {
      msg.textContent = "Enter a subject name.";
      return;
    }
    make.disabled = true;
    try {
      let pages = [];
      for (const f of files) {
        msg.textContent = "Reading " + f.name;
        pages.push(...(await extract(f)));
      }
      if (paste) pages.push({ ref: "Pasted notes", text: paste });
      if (!form.isConnected || !dlg.open) return;
      if (!pages.some((p) => p.text.trim()))
        throw Error("No readable content. Choose a text file or paste notes.");
      if (kind === "notes") reviewOutline(pages, name, date, outline);
      else reviewPaper(pages, name, date, label, kind);
    } catch (err) {
      msg.textContent = err.message;
      make.disabled = false;
    }
  };
}
function changeMaterial() {
  let notes = $("#material").value === "notes";
  $("#noteFields").hidden = !notes;
  $("#paperFields").hidden = notes;
  $("#paste").placeholder = notes
    ? "# Topic\n## Subtopic\nTerm: definition"
    : "1. What is 3 + 4?\nA. 6\nB. 7\nAnswer: B";
}
function headingText(s) {
  return s
    .trim()
    .replace(
      /^(?:#+\s*|[-•*]\s+|\d+(?:\.\d+)*[.)]?\s+|(?:chapter|unit|module|topic|subtopic|lesson|section)\s*\d*\s*[:.\-–—]?\s+)/i,
      "",
    )
    .replace(/:$/, "")
    .trim();
}
function outlineLines(pages, outline) {
  const specified = outline
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => ({
      title: headingText(l),
      sub: /^(?:\s+|##|\d+\.\d+|subtopic\b)/i.test(l),
    }));
  let out = [],
    last = "",
    active = false;
  for (const [idx, p] of pages.entries()) {
    const file = p.ref
      .replace(/ · (Page|Slide) \d+$/, "")
      .replace(/\.[^.]+$/, "");
    if (last !== file) {
      active = false;
      last = file;
    }
    out.push("@@ " + (idx + 1));
    const lines = p.text
      .split(/\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const marked = lines.some((l) =>
      /^#\s|^(chapter|unit|module|topic|lesson)\b\s*[:\d-]/i.test(l),
    );
    const plain =
      lines.length === 1 &&
      !marked &&
      !specified.length &&
      p.ref.indexOf(" · ") < 0;
    if (plain) {
      const sentences = lines[0].split(/(?<=[.!?])\s+(?=[A-Z])/);
      const concepts = sentences.map(
        (t) =>
          t.match(
            /^([A-Z][\w -]{1,50}?)\s+(?:is|are|means|refers to|measures|describes|predicts)\s+/,
          )?.[1],
      );
      if (concepts.filter(Boolean).length > 1) {
        for (let i = 0; i < sentences.length; i++) {
          if (concepts[i] || !active) {
            out.push("# " + (concepts[i] || file));
            active = true;
          }
          out.push(sentences[i]);
        }
        continue;
      }
    }
    for (const [i, line] of lines.entries()) {
      const title = headingText(line),
        match = specified.find((x) => norm(x.title) === norm(title));
      let level = 0;
      if (match) level = match.sub ? 2 : 1;
      else if (
        /^#{2,}\s+|^(?:subtopic|section)\b\s*[:\d-]|^\d+\.\d+\.?\s+/i.test(line)
      )
        level = 2;
      else if (
        /^#\s+|^(?:chapter|unit|module|topic|lesson)\b\s*[:\d-]|^\d+[.)]\s+[A-Z]/i.test(
          line,
        ) &&
        line.length < 100 &&
        !/[?!.]$/.test(line)
      )
        level = 1;
      else if (
        title &&
        line.length < 78 &&
        i + 1 < lines.length &&
        !/[.!?=;:]/.test(title) &&
        title.split(/\s+/).length <= 8 &&
        !/\b(is|are|has|means|uses|can|theory of the)\b/i.test(title) &&
        !/^[-*•]/.test(line)
      ) {
        const looksTitle =
          /^(?:[A-Z][\w’'-]*|of|for|in|to|and|the|on|&)(?:\s+(?:[A-Z][\w’'-]*|of|for|in|to|and|the|on|&))*$/.test(
            title,
          );
        if (
          line.endsWith(":") ||
          looksTitle ||
          (/^[A-Z][a-z -]+$/.test(title) && title.split(" ").length <= 4) ||
          (i === 0 && / · (Slide|Page) /.test(p.ref))
        )
          level =
            active && (specified.length || marked || line.endsWith(":"))
              ? 2
              : 1;
      }
      if (level && title) {
        if (level === 2 && !active) {
          out.push("# " + file);
          active = true;
        }
        out.push((level === 1 ? "# " : "## ") + title);
        active = true;
      } else {
        if (!active) {
          out.push("# " + file);
          active = true;
        }
        out.push(line);
      }
    }
  }
  return out.join("\n");
}
function compileOutline(text, pages, name, date, outline) {
  const groups = new Map(),
    gaps = new Set(),
    wanted = [];
  let chapter = "",
    branch = "",
    ref = pages[0].ref,
    buf = [];
  function flush() {
    let body = buf.join("\n").trim();
    buf = [];
    if (!body) return;
    let key = norm(chapter || "General");
    if (!groups.has(key))
      groups.set(key, {
        subject: name,
        name: chapter || "General",
        date,
        pages: [],
        cards: [],
      });
    const d = groups.get(key),
      p = { ref, text: body, branch: branch || "Key ideas" };
    d.pages.push(p);
    let cards = generate([p]);
    if (!cards.length) cards = blanks(p);
    if (!cards.length)
      cards = [
        {
          q:
            "What do the notes say about " +
            (branch || chapter || "this section") +
            "?",
          a: body,
          ref,
          source: body,
        },
      ];
    for (const c of cards) {
      c.topic =
        branch ||
        (c.topic !== ref && c.topic !== "Key concepts" && c.topic.length < 43
          ? c.topic
          : "Key ideas");
      if (
        !d.cards.some((x) => norm(x.q) === norm(c.q) && norm(x.a) === norm(c.a))
      )
        d.cards.push(c);
    }
  }
  for (let s of text.split("\n")) {
    if (/^@@ \d+$/.test(s)) {
      flush();
      ref = pages[Number(s.slice(3)) - 1]?.ref || ref;
    } else if (/^#\s+/.test(s)) {
      flush();
      chapter = s.slice(1).trim();
      branch = "";
      wanted.push([chapter, ""]);
    } else if (/^##+\s+/.test(s)) {
      flush();
      branch = s.replace(/^#+\s+/, "").trim();
      wanted.push([chapter, branch]);
    } else buf.push(s);
  }
  flush();
  let parent = "";
  for (let s of outline.split("\n").filter((l) => l.trim())) {
    let t = headingText(s);
    if (/^(?:\s+|##|\d+\.\d+|subtopic\b)/i.test(s)) wanted.push([parent, t]);
    else {
      parent = t;
      wanted.push([t, ""]);
    }
  }
  for (let [topic, sub] of wanted) {
    let group = groups.get(norm(topic));
    if (
      topic &&
      (!group || (sub && !group.cards.some((c) => norm(c.topic) === norm(sub))))
    )
      gaps.add(topic + (sub ? " / " + sub : ""));
  }
  return { name, sets: [...groups.values()], missing: [...gaps] };
}
function splitSubject(pages, name, date, outline) {
  return compileOutline(
    outlineLines(pages, outline),
    pages,
    name,
    date,
    outline,
  );
}
let stagedTopics;
function reviewOutline(pages, name, date, outline) {
  modal(
    "Review topic structure",
    `<p>${esc(name)} · Edit the headings before saving. Use <b>#</b> for topics and <b>##</b> for subtopics. The @@ lines preserve page references.</p><div class=row>${btn("Topic", "insertHeading(1)", "plus", "outline")}${btn("Subtopic", "insertHeading(2)", "plus", "outline")}</div><textarea id=treeText aria-label="Editable course outline"></textarea><div id=treeSummary></div><p id=importIssue role=status></p><button class=dark id=saveTopics onclick="commitTopics()">Save subject</button>`,
  );
  dlg.className = "test";
  const el = $("#treeText");
  el.value = outlineLines(pages, outline);
  function refresh() {
    stagedTopics = compileOutline(el.value, pages, name, date, outline);
    const { sets, missing } = stagedTopics;
    $("#treeSummary").innerHTML =
      "<b>" +
      sets.length +
      " topics · " +
      sets.reduce((s, d) => s + d.cards.length, 0) +
      " cards</b>" +
      sets
        .map(
          (d) =>
            "<details><summary>" +
            esc(d.name) +
            " · " +
            d.cards.length +
            " cards</summary>" +
            subtopics(d)
              .map(
                (t) =>
                  "<p>" +
                  esc(t) +
                  " · " +
                  d.cards.filter((c) => c.topic === t).length +
                  " cards</p>",
              )
              .join("") +
            "</details>",
        )
        .join("") +
      (missing.length
        ? "<p>Needs notes · " + missing.map(esc).join(" · ") + "</p>"
        : "");
    $("#saveTopics").disabled = !sets.length;
  }
  el.oninput = refresh;
  refresh();
}
function insertHeading(n) {
  let e = $("#treeText"),
    i = e.value.lastIndexOf("\n", e.selectionStart - 1) + 1;
  e.setRangeText("#".repeat(n) + " ", i, i, "end");
  e.focus();
  e.oninput();
}
function storeImport(copy, index, m) {
  if (
    account
      ? new Blob([JSON.stringify(copy)]).size > 1899800
      : JSON.stringify(copy).length > 2450000
  ) {
    $("#importIssue").textContent = "Workspace too large. Try fewer pages.";
    return false;
  }
  state = copy;
  openTopic(index, m);
  return true;
}
function commitTopics() {
  const { sets, missing, name } = stagedTopics,
    copy = structuredClone(state);
  for (const d of sets) {
    let old = copy.sets.find(
      (x) => !x.paper && x.subject === name && norm(x.name) === norm(d.name),
    );
    if (!old) copy.sets.push(d);
    else {
      const seen = new Set(old.cards.map((c) => norm(c.q) + "|" + norm(c.a)));
      old.cards.push(
        ...d.cards.filter((c) => !seen.has(norm(c.q) + "|" + norm(c.a))),
      );
      old.pages = [...(old.pages || []), ...d.pages];
      old.date = d.date;
    }
  }
  copy.gaps = copy.gaps || [];
  let g = copy.gaps.find((x) => x.name === name);
  if (!g) {
    g = { name, topics: [] };
    copy.gaps.push(g);
  }
  g.topics = [...new Set([...g.topics, ...missing])].filter((t) => {
    let [a, b] = t.split(" / ");
    return !copy.sets.some(
      (d) =>
        d.subject === name &&
        !d.paper &&
        norm(d.name) === norm(a) &&
        (!b || subtopics(d).some((x) => norm(x) === norm(b))),
    );
  });
  if (
    storeImport(
      copy,
      copy.sets.findIndex((x) => x.subject === name && !x.paper),
      4,
    )
  )
    stagedTopics = null;
}
