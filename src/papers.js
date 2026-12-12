let paperDraft;
const noKey = "No answer supplied. Check your course material before marking.";
function keywords(s) {
  return new Set(
    norm(s)
      .match(/[\p{L}\d]+/gu)
      ?.filter(
        (t) =>
          t.length > 1 &&
          !/^(the|what|which|how|with|and|for|this|are|from|that|does|was|given|find|when|where|answer|following|calculate|correct|into|have|between|use|can|explain|why|not|using|is|of|to|an|in|it|on|or|by|as|be)$/.test(
            t,
          ),
      ) || [],
  );
}
function similarity(a, b) {
  let x = keywords(a),
    y = keywords(b);
  return (
    [...x].filter((t) => y.has(t)).length /
    Math.sqrt(Math.max(1, x.size * y.size))
  );
}
function closest(q, sets) {
  let best = 0,
    topic = "";
  for (const d of sets) {
    const score =
      Math.max(
        ...d.cards.map((c) =>
          similarity(q, d.name + " " + c.topic + " " + c.q + " " + c.a),
        ),
      ) + similarity(q, d.name);
    if (score > best) {
      best = score;
      topic = d.name;
    }
  }
  return best >= 0.14 ? topic : "Unmatched";
}
function keyValue(raw, options) {
  let val = raw.trim(),
    letter = val.match(/^\(?([a-f])(?:[).:]|$|\s+-)/i);
  if (options.length && letter)
    return options[letter[1].toUpperCase().charCodeAt(0) - 65] || "";
  if (options.length) return options.find((s) => norm(s) === norm(val)) || "";
  return val;
}
function readPaper(pages, sets) {
  let all = [],
    files = new Map();
  for (const p of pages) {
    const k = p.ref.replace(/ · (Page|Slide) \d+$/, "");
    if (!files.has(k)) files.set(k, []);
    files.get(k).push(p);
  }
  for (const parts of files.values()) {
    let rows = [],
      current = null,
      keys = {},
      keyMode = false,
      field = "q",
      pending = "";
    function begin(ref, num, q) {
      current = { ref, num, q, options: [], answer: "", explanation: "" };
      rows.push(current);
      field = "q";
    }
    for (const page of parts) {
      let lines = page.text
        .replace(/[ \t]+([A-D])\.\s+/g, "\n$1. ")
        .replace(/\s+((?:Correct )?Answer|Ans|Solution):/gi, "\n$1:")
        .replace(/\s+\(([A-Fa-f])\)\s+/g, "\n$1. ")
        .replace(/[ \t]+([A-Da-d])[)]\s+/g, "\n$1. ")
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean);
      for (let line of lines) {
        let m;
        if (/^(?:answer\s*key|answers)\b/i.test(line)) {
          keyMode = true;
          line = line.replace(/^answers?(?:\s+key|s)\s*[:\-]?/i, "");
        }
        if (keyMode) {
          for (let pair of line.matchAll(/(\d+)\s*[.):=\-]?\s*([a-f])\b/gi))
            keys[pair[1]] = pair[2];
          continue;
        }
        if (
          (m = line.match(
            /^(?:q(?:uestion)?\s*\.?\s*(\d+)[.):-]?|\(?(\d+)[.)\-:]|Q:)\s*(.*)$/i,
          )) &&
          !/^\d+\.\d/.test(line)
        ) {
          if (
            current &&
            !current.options.length &&
            !current.answer &&
            !m[3] &&
            /question/i.test(line) &&
            current.q.endsWith("?")
          ) {
            current.num = m[1];
            continue;
          }
          begin(
            page.ref,
            m[1] || m[2] || String(rows.length + 1),
            m[3].replace(/^answer\s*:?/i, ""),
          );
          continue;
        }
        if (
          (m = line.match(
            /^(?:(?:the\s+)?correct\s+answer(?:\s+is)?|ans(?:wer)?|solution|key)\s*[:=\-]\s*(.*)$/i,
          )) &&
          current
        ) {
          current.answer = m[1];
          field = "answer";
          continue;
        }
        if (
          (m = line.match(
            /^(?:explanation|reason|feedback)\s*[:=\-]\s*(.*)$/i,
          )) &&
          current
        ) {
          current.explanation = m[1];
          field = "explanation";
          continue;
        }
        if ((m = line.match(/^\(?([A-Fa-f])[.)]\s*(.*)$/)) && current) {
          current.options.push(m[2]);
          field = "option";
          continue;
        }
        if (
          /^(?:question text|answer|select one:|not yet answered|marked out of .*|flag question)$/i.test(
            line,
          )
        )
          continue;
        if (
          !current ||
          (line.endsWith("?") &&
            (current.answer || current.q.endsWith("?") || field === "option"))
        ) {
          begin(page.ref, String(rows.length + 1), line);
          continue;
        }
        if (field === "option")
          current.options[current.options.length - 1] += " " + line;
        else current[field] = (current[field] + " " + line).trim();
      }
    }
    for (const r of rows) {
      if (
        !r.q ||
        (rows.length > 1 &&
          !r.options.length &&
          !r.answer &&
          !r.q.endsWith("?") &&
          /^(quiz|assignment|exam|test|instructions)\b/i.test(r.q))
      )
        continue;
      r.options = r.options.map((s) => s.trim()).filter(Boolean);
      r.answer = r.answer || keys[r.num] || "";
      r.topic = closest(r.q, sets);
      all.push(r);
    }
  }
  return all;
}
function reviewPaper(pages, name, date, label, kind) {
  const sets = state.sets.filter((d) => d.subject === name && !d.paper),
    rows = readPaper(pages, sets);
  if (!rows.length)
    throw Error(
      "No questions detected. Try numbered questions or paste the text.",
    );
  paperDraft = { rows, name, date, label, kind };
  modal(
    "Review questions",
    `<p>${esc(name)} · ${esc(label)} · ${rows.length} questions detected</p>
 <p class=muted>Check suggested topics and keys. Enter the correct letter or answer text. Missing keys require self-marking. Clear a question to exclude it.</p>
 <datalist id=matches>${sets.map((d) => '<option value="' + esc(d.name) + '"></option>').join("")}</datalist>
 <form onsubmit="event.preventDefault();savePaper()">${rows
   .map(
     (
       r,
       i,
     ) => `<details ${i === 0 ? "open" : ""}><summary>${i + 1}. ${esc(r.q.slice(0, 80))} · ${keyValue(r.answer, r.options) ? "Key found" : "Check key"}</summary>
 <label>Question<textarea id=pq${i}>${esc(r.q)}</textarea></label><label>Answer choices, one per line<textarea id=po${i}>${esc(r.options.join("\n"))}</textarea></label><label>Answer key<input id=pa${i} value="${esc(r.answer)}"></label><label>Topic<input id=pt${i} list=matches value="${esc(r.topic)}"></label><small>${esc(r.ref)}</small></details>`,
   )
   .join("")}
 <p id=importIssue role=status></p><button class=dark>Save question bank</button></form>`,
  );
  dlg.className = "test";
}
function savePaper() {
  const { rows, name, date, label, kind } = paperDraft,
    cards = [];
  for (const [i, r] of rows.entries()) {
    const q = $("#pq" + i).value.trim();
    if (!q) continue;
    const options = $("#po" + i)
        .value.split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      raw = $("#pa" + i).value.trim(),
      a = keyValue(raw, options);
    if (
      options.length === 1 ||
      new Set(options.map(norm)).size !== options.length ||
      (raw && !a)
    ) {
      $("#importIssue").textContent =
        "Check the options and answer for question " +
        (i + 1) +
        ". Use a matching letter or leave the key blank.";
      $("#pq" + i).closest("details").open = true;
      $("#pa" + i).focus();
      return;
    }
    cards.push({
      q,
      a: a || noKey,
      unkeyed: !a,
      options,
      topic: $("#pt" + i).value.trim() || "Unmatched",
      ref: r.ref + " · Q" + r.num,
      source: [q, ...options, r.explanation].join("\n").trim(),
    });
  }
  if (!cards.length) {
    $("#importIssue").textContent = "Keep at least one question.";
    return;
  }
  const copy = structuredClone(state);
  copy.sets.push({ name: label, subject: name, date, paper: kind, cards });
  if (storeImport(copy, copy.sets.length - 1, 2)) paperDraft = null;
}
function paperPanels() {
  let papers = members().filter((d) => d.paper);
  return papers.length
    ? "<h2>Assignments & quizzes</h2>" +
        papers
          .map(
            (d) =>
              `<div class="panel row between wrap"><div><b>${esc(d.name)}</b><br><small>${d.cards.length} questions · ${d.cards.filter((c) => !c.unkeyed).length} keyed</small></div>${btn(d.run ? "Resume mock" : "Practice paper", "openTopic(" + state.sets.indexOf(d) + ",2)", "clipboard-check", "dark")}</div>`,
          )
          .join("")
    : "";
}
function relatedQuestions(pool, sets) {
  const bank = sets
    .filter((d) => !d.paper)
    .flatMap((d) => d.cards.map((c) => ({ ...c, unit: d.name })));
  const used = new Set(pool.map((c) => norm(c.q))),
    out = [];
  for (const p of pool) {
    let best = 0,
      chosen;
    for (let c of bank) {
      if (used.has(norm(c.q))) continue;
      const match = norm(c.unit) === norm(p.topic);
      const weight =
        similarity(p.q, c.q + " " + c.a + " " + c.topic) + (match ? 1 : 0);
      if (weight > best) {
        best = weight;
        chosen = c;
      }
    }
    if (chosen && best >= 0.14) {
      used.add(norm(chosen.q));
      out.push({ ...chosen, ref: chosen.ref + " · Matched to " + p.ref });
    }
  }
  return out;
}
function bankForTopic() {
  return members()
    .filter((d) => d.paper)
    .flatMap((d) => d.cards.filter((c) => norm(c.topic) === norm(deck.name)));
}
function paperControls() {
  if (!deck.paper) return "";
  const related = relatedQuestions(scoped(), members()).length;
  return `<div class=panel><h2>Practice from this paper</h2><p>Replay original questions with their choices, or build a fresh test using different cards from your notes matched to the paper’s topics and wording.</p><small>${related} related questions available · ${scoped().filter((c) => c.unkeyed).length} missing keys</small><div class="row wrap">${btn("Draft similar questions", "aiView(true)", "sparkles", "outline")}</div></div>`;
}
