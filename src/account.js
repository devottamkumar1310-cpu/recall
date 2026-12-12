let account = null,
  pending = "",
  synced = "",
  writing = false,
  syncTimer,
  conflict = false,
  syncLabel = "On this device",
  unavailable = false;
function statusLabel(s) {
  syncLabel = s;
  let el = $("#syncLabel");
  if (el) el.textContent = s;
}
function persist() {
  const data = JSON.stringify(state);
  if (!account) {
    localStorage.recallV1 = data;
    return;
  }
  pending = data;
  if (conflict || writing) return;
  if (pending === synced) {
    statusLabel("Synced");
    return;
  }
  statusLabel("Saving…");
  clearTimeout(syncTimer);
  syncTimer = setTimeout(pushCloud, 650);
}
async function pushCloud() {
  if (!account || writing || conflict || pending === synced) return;
  writing = true;
  let snapshot = pending;
  try {
    let res = await fetch("/api/workspace", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Recall-Owner": account.owner,
      },
      body: JSON.stringify({
        state: JSON.parse(snapshot),
        revision: account.revision,
      }),
    });
    if (res.status === 409) {
      conflict = true;
      statusLabel("Conflict · open account");
      return;
    }
    if (!res.ok) {
      statusLabel(
        res.status === 413 ? "Too large · back up" : "Unsaved · retry",
      );
      return;
    }
    account.revision = (await res.json()).revision;
    synced = snapshot;
    statusLabel(synced === pending ? "Synced" : "Saving…");
  } catch {
    statusLabel("Unsaved · retry");
  } finally {
    writing = false;
    if (snapshot !== pending && !conflict) persist();
  }
}
function accountView() {
  modal(
    "Your workspace",
    account
      ? `<p>Signed in with ChatGPT. Notes, cards, progress and test history sync privately to this account. Reload to see changes from another device.</p><p><b>${esc(syncLabel)}</b> · 1.9 MB per workspace</p>${conflict ? "<p>Another session saved first. Download a backup before reloading. Reloading drops unsaved changes.</p>" : ""}
 <div class="row wrap">${btn("Download backup", "downloadBackup()", "download", "outline")}${btn("Reload", "location.reload()", "refresh-cw", "outline")}${!conflict ? btn("Sync now", "dlg.close();pushCloud()", "cloud-upload", "dark") : ""}</div>
 <p>Guest decks stay on this device. Import a copy only if they belong to you.</p>${btn("Import guest decks", "importGuest()", "folder-input", "outline")}<hr><a target="_top" href="/signout-with-chatgpt?return_to=/" onclick="return pending===synced||confirm('Leave without saving your latest changes?')">Sign out</a>`
      : `<p>Guest decks stay in this browser profile. Anyone using this profile can read them.</p><p>Sign in to sync a separate private workspace across devices. You can import guest decks after signing in.</p>${unavailable ? "<p>Cloud storage is unavailable. Reload to retry.</p>" : ""}<a class="login" target="_top" href="/signin-with-chatgpt?return_to=/">Sign in with ChatGPT</a>`,
  );
}
function importGuest() {
  let guest = JSON.parse(localStorage.recallV1 || "null");
  if (!guest) return alert("No local decks found.");
  let sets = validateBackup({ version: 1, state: guest })
    .sets.map((d) => {
      if (!d.builtin) return d;
      if (
        !d.run &&
        !d.history?.length &&
        !d.date &&
        !d.pages &&
        d.cards.length === 8 &&
        !d.cards.some((c) => c.star || c.level != null) &&
        JSON.stringify(d.cards) ===
          JSON.stringify(mlDecks().find((x) => x.name === d.name)?.cards)
      )
        return null;
      return { ...d, builtin: false, subject: "Machine Learning · Guest copy" };
    })
    .filter(Boolean)
    .filter(
      (d) =>
        !state.sets.some(
          (x) =>
            (x.builtin && d.builtin && x.name === d.name) ||
            JSON.stringify(x) === JSON.stringify(d),
        ),
    );
  if (!sets.length) return alert("No new guest decks found.");
  if (
    !confirm(
      "Copy " +
        sets.length +
        " decks, including their notes and progress, into your private account?",
    )
  )
    return;
  const next = { sets: [...state.sets, ...sets], id: state.sets.length };
  if (new Blob([JSON.stringify(next)]).size > 1899800)
    return alert(
      "These decks exceed the cloud limit. Import smaller sets individually.",
    );
  state = { ...state, ...next };
  go(state.id);
}
async function boot() {
  $("main").innerHTML = "<section>Opening Recall…</section>";
  try {
    let res = await fetch("/api/workspace", {
      cache: "no-store",
      signal: AbortSignal.timeout(9000),
    });
    if (res.ok) {
      let a = await res.json();
      if (!a.owner) throw Error();
      if (a.state) state = validateBackup({ version: 1, state: a.state });
      synced = pending = JSON.stringify(state);
      account = { owner: a.owner, revision: a.revision };
      syncLabel = "Synced";
    } else if (res.status !== 401) throw Error();
  } catch {
    unavailable = true;
    syncLabel = "Guest · cloud offline";
  }
  if (!account && localStorage.recallV1) {
    try {
      state = validateBackup({
        version: 1,
        state: JSON.parse(localStorage.recallV1),
      });
    } catch {
      $("main").textContent =
        "Unable to open the saved workspace. Your data has not been replaced.";
      return;
    }
  }
  if (
    !state.outlineVersion &&
    !localStorage.recallV1 &&
    (!account || account.revision === 0)
  )
    state.sets = state.sets.filter(
      (x) => x.name !== "Machine Learning" || !x.sample,
    );
  initTopics();
  render();
}
if (typeof window.addEventListener === "function") {
  window.addEventListener("beforeunload", (e) => {
    if (account && pending !== synced) {
      e.preventDefault();
      e.returnValue = true;
    }
  });
  window.addEventListener("online", pushCloud);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pushCloud();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && account) location.reload();
  });
}
