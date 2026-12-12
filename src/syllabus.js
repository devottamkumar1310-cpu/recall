function subjects() {
  return [...new Set(state.sets.map((d) => d.subject).filter(Boolean))];
}
function subjectNav() {
  return (
    "<div class=label>Subjects</div>" +
    subjects()
      .filter((name) =>
        state.sets.some((d) => d.subject === name && !d.builtin),
      )
      .map((name, i) =>
        btn(
          '<span class=tile style="background:' +
            colors[i % 4] +
            '">' +
            ic(symbols[i % 4]) +
            "</span>" +
            esc(name),
          "openTopic(" +
            state.sets.findIndex((x) => x.subject === name) +
            ",4)",
          "",
          deck.subject === name ? "active" : "",
        ),
      )
      .join("") +
    "<div class=label>Other sets</div>" +
    state.sets
      .map((d, i) =>
        d.subject
          ? ""
          : btn(
              esc(d.name),
              "selectDeck(" + i + ")",
              "book-open",
              deck === d ? "active" : "",
            ),
      )
      .join("")
  );
}
function openTopic(i, m) {
  scope = "";
  dlg.close();
  state.id = i;
  mode = m;
  list = null;
  filter = 0;
  back = false;
  $("aside").classList.remove("open");
  render();
  window.scrollTo(0, 0);
}
function members() {
  return state.sets.filter((x) => x.subject === deck.subject);
}
function topicPicker() {
  if (!deck.subject) return "";
  return (
    '<div class="row between wrap crumb">' +
    btn("All topics", "openTopic(state.id,4)", "layout-grid", "outline") +
    '<select aria-label="Change topic" onchange="openTopic(+this.value,mode)">' +
    members()
      .map(
        (x) =>
          '<option value="' +
          state.sets.indexOf(x) +
          '" ' +
          (x === deck ? "selected" : "") +
          ">" +
          esc(x.name) +
          "</option>",
      )
      .join("") +
    "</select></div>"
  );
}
function overview() {
  const sets = members().filter((d) => !d.paper),
    count = sets.reduce((s, d) => s + d.cards.length, 0),
    tested = sets.filter((d) => d.history?.length).length,
    missing = state.gaps?.find((x) => x.name === deck.subject)?.topics || [];
  return `<div class="row between wrap"><h1>${esc(deck.subject)}</h1><div class="row wrap">${btn("Add notes", "upload(true)", "plus", "outline")}${btn("Assignment or quiz", "upload(true,true)", "clipboard-check", "dark")}</div></div>
 <p class=muted>${sets.length} topics · ${sets.reduce((n, d) => n + subtopics(d).length, 0)} subtopics · ${count} flashcards</p>
 <div class="row between"><b>${tested} of ${sets.length} topics tested</b>${btn(deck.date || "Set exam date", "setSubjectDate()", "calendar-days", "date")}</div>
 <div class=progress><div style="width:${(tested * 100) / (sets.length || 1)}%"></div></div>
 ${missing.length ? "<div class=box><b>Needs notes</b><p>" + missing.map(esc).join(" · ") + "</p></div>" : ""}
 ${paperPanels()}<div class="row between wrap toolsRow"><input type=search placeholder="Find a topic" aria-label="Find a topic" oninput="filterTopics()" id=findTopic><select id=coverage aria-label="Coverage" onchange="filterTopics()"><option value=all>All topics</option><option value=new>Untested</option><option value=miss>Missed cards</option></select></div>
 <div class=topics>${sets
   .map((d, k) => {
     const i = state.sets.indexOf(d),
       t = d.history?.[0],
       seen = d.cards.filter((x) => x.level != null).length;
     return `<article class="panel topic" data-index="${i}"><div class="row between"><span class=tile style="background:${colors[k % 4]}">${ic(["book-open", "network", "chart-no-axes-column", "brain"][k % 4])}</span><small>${d.run ? "Test in progress" : t ? "Latest test · " + t.score + "/" + t.total : "Untested"}</small></div>
 <h3>${esc(d.name)}</h3><small>${seen} of ${d.cards.length} cards reviewed · ${new Set(d.cards.map((c) => c.topic)).size} subtopics</small><div class="row wrap chips">${subtopics(
   d,
 )
   .map((t, j) =>
     btn(esc(t), "openTopic(" + i + ",0);pickBranch(subtopics()[" + j + "])"),
   )
   .join("")}</div>
 <div class="row topicActions">${["Flashcards", "Mind map", d.run ? "Resume" : "Mock test"].map((label, m) => btn(label, "openTopic(" + i + "," + m + ")", ["layers", "workflow", "clipboard-check"][m], m === 2 ? "dark" : "outline")).join("")}</div></article>`;
   })
   .join("")}</div><p id=noMatch hidden>No matching topics.</p>`;
}
function filterTopics() {
  let shown = 0;
  for (let e of document.querySelectorAll(".topic")) {
    const d = state.sets[+e.dataset.index],
      filter = $("#coverage").value;
    e.hidden =
      !norm(d.name).includes(norm($("#findTopic").value)) ||
      (filter === "new" && !!d.history?.length) ||
      (filter === "miss" && !d.cards.some((c) => c.level === 0));
    if (!e.hidden) shown++;
  }
  $("#noMatch").hidden = !!shown;
}
function setSubjectDate() {
  modal(
    "Subject exam date",
    "<p>Apply to every topic in " +
      esc(deck.subject) +
      '.</p><input type=date id=subjectDate value="' +
      esc(deck.date) +
      '">' +
      btn(
        "Save date",
        'members().forEach(x=>x.date=document.getElementById("subjectDate").value);dlg.close();render()',
        "",
        "dark",
      ),
  );
}
function topicMap() {
  return (
    "<div class=mapHeading>" +
    esc(scope || deck.name) +
    "</div><div class=treeGrid>" +
    [...new Set(scoped().map((c) => c.topic))]
      .map(
        (t, i) =>
          `<div class="panel treeNode" style="--tone:${colors[i % 4]}"><b>${esc(t)}</b>${deck.cards.map((c, j) => (c.topic === t ? `<details><summary>${esc(c.q)}</summary><p>${esc(c.a)}</p>${btn("Practice card", "jump(" + j + ")", "layers", "outline")}</details>` : "")).join("")}</div>`,
      )
      .join("") +
    "</div>"
  );
}
