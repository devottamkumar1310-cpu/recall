const courseText = `Learning paradigms
Tasks|What distinguishes supervised learning?|Examples include target values.|Which task predicts a numeric quantity?|Regression estimates a continuous response.
Targets|What does classification predict?|A class label or class probabilities.|Is a numeric postal code necessarily a regression target?|No. Codes can represent categories with no numeric ordering.
Feedback|How does clustering learn?|It groups observations using similarity without target labels.|What guides reinforcement learning?|Rewards from actions and their long-term consequences.
Practice|How would you group shoppers without segments?|Cluster customers using features such as purchase frequency.|A model predicts whether a bill is overdue. What task is this?|Binary classification with overdue and current as labels.
Sampling and validation
Splits|What does the training split do?|It supplies examples for fitting model parameters.|Why reserve a validation split?|It guides model and hyperparameter selection.
Cross-validation|How does k-fold validation work?|Rotate the held-out fold and average the k validation scores.|With 100 samples and 5 equal folds, how many train per round?|80 train and 20 validate.
Resampling|How does a bootstrap sample differ from a permutation?|It draws with replacement so rows may repeat.|Why stratify a split?|To approximately preserve class proportions.
Leakage|When should a scaler be fitted during cross-validation?|Within each training fold, before transforming its validation fold.|What split suits forecasting future demand?|Train on earlier periods and evaluate on later periods.
Feature selection
Filters|What does a filter score?|A property such as association with the target without repeatedly fitting the final model.|What does Pearson correlation measure?|Linear association between two variables.
Ranks|What does Spearman correlation use?|Pearson correlation of ranks to measure monotone association.|When can mutual information beat correlation?|For nonlinear dependence with weak linear correlation.
Wrappers|Where does forward selection begin?|With no selected features, adding a useful feature each step.|Where does backward elimination begin?|With all candidate features, removing one at a time.
Practice|What test can assess dependence between two categorical variables?|A chi-square independence test on a contingency table.|Why select features inside each fold?|Using validation labels for selection leaks information and inflates scores.
Principal component analysis
Goal|What does the first principal component maximize?|Variance of centered projections along a unit direction.|What constraint applies to successive PCA axes?|They are orthogonal to earlier axes.
Procedure|Why center data before PCA?|To measure variation around the sample mean.|When is standardization useful?|When units differ and large scales would dominate variance.
Spectrum|What gives a component direction?|An eigenvector of the covariance matrix.|What does the corresponding eigenvalue measure?|Variance along that direction.
Practice|Eigenvalues are 6, 3 and 1. What do two components retain?|90% because (6 + 3) / 10 = 0.9.|What is the shape after projecting 50 rows onto two axes?|50 × 2, with one score per row per component.
Linear discriminant analysis
Goal|What extra information does LDA use compared with PCA?|Class labels guide the projection.|Which scatter should be small after projection?|Within-class scatter relative to between-class separation.
Criterion|What is the Fisher ratio for direction w?|wᵀSᵦw / wᵀS𝓌w, when the denominator is positive.|What defines within-class scatter?|Deviations of samples from their respective class means.
Dimensions|What bounds the number of discriminant directions?|At most min(number of features, classes − 1).|How many axes can 4 classes yield in 10 dimensions?|At most three.
Practice|Why might PCA lose a class distinction?|The separating direction may have little overall variance.|What can help when within-class scatter is singular?|Regularization or dimension reduction before solving.
Singular value decomposition
Factors|How is a real matrix factorized by SVD?|X = UΣVᵀ with orthonormal singular vectors.|Where are singular values stored?|On the diagonal of Σ, nonnegative and usually descending.
Rank|What determines exact matrix rank?|The count of nonzero singular values.|What does a rank-k approximation retain?|The k largest singular values and matching vector pairs.
PCA link|For centered X, what supplies PCA directions?|The right singular vectors, columns of V.|How does σ relate to a sample covariance eigenvalue?|λ = σ² / (n − 1).
Practice|With σ = 6 and n = 10, what is λ?|36 / 9 = 4.|Singular values are 5, 3, 0. What is rank-one squared Frobenius error?|9, the sum of squared discarded singular values.
Linear regression
Model|What is a simple regression prediction?|ŷ = b + wx.|What does the slope represent?|Change in predicted response for one extra unit of x.
Least squares|What is a residual?|Observed minus predicted response, y − ŷ.|Which objective does ordinary least squares minimize?|The sum of squared residuals.
Solution|How do you calculate the simple slope with nonconstant x?|Sum of centered cross-products divided by sum of centered x squares.|How do you find the intercept?|b = ȳ − w x̄.
Practice|For ŷ = 2 + 3x, predict at x = 4.|14.|For points (1,3), (2,5), (3,7), find the fitted line.|ŷ = 1 + 2x because every point lies on it.
Gradient descent
Update|What is the gradient descent rule?|θ ← θ − α∇J(θ).|Why subtract the gradient?|The negative gradient is a local descent direction for a nonzero gradient.
Learning rate|What can an excessive learning rate cause?|Oscillation or divergence from the minimum.|What is a risk of a tiny learning rate?|Very slow progress within the iteration budget.
Variants|What does batch gradient descent use per update?|All training observations.|What distinguishes mini-batch updates?|Each gradient uses a subset of examples.
Practice|For J = w² − 6w + 10, what is the derivative?|2w − 6.|Starting at 0 with α = 0.25 on J = w² − 6w + 10, find w after two updates.|1.5 then 2.25.
Model fit and regularization
Diagnosis|What pattern suggests underfitting?|High error on both training and validation data.|What pattern suggests overfitting?|Low training error but much higher validation error.
Coefficients|What does multicollinearity do to coefficients?|Strongly related predictors can make individual estimates unstable.|What is the ridge penalty?|λ times the sum of squared slopes.
Sparsity|What does Lasso penalize?|The sum of absolute coefficients scaled by λ.|Why can Lasso select features?|Its L1 penalty can set coefficients exactly to zero.
Practice|What happens as ridge λ becomes very large?|Penalized slopes shrink toward zero.|Why standardize before penalizing slopes?|Units affect coefficient size and hence the effective penalty.
Regression metrics
Errors|How do you compute MAE?|Average the absolute residuals.|What does MSE emphasize?|Large residuals through squaring.
Scale|How is RMSE calculated?|Take the square root of MSE.|Which of MSE and RMSE has target units?|RMSE is in original units while MSE uses squared units.
Fit|What is R² for nonconstant targets?|1 − residual sum of squares / total sum of squares.|When is R² negative?|Predictions have greater squared error than the evaluation mean baseline.
Practice|For residuals 2 and −4, what is MAE?|3.|For residuals 2 and −4, what is RMSE?|√10 ≈ 3.16.
Distance metrics
Numeric|How is Euclidean distance calculated?|Square root of the sum of squared coordinate differences.|How is Manhattan distance calculated?|Sum of absolute coordinate differences.
Generalization|What does Minkowski distance use?|The pth root of the sum of absolute differences raised to p, for p ≥ 1.|What is Chebyshev distance?|The largest absolute coordinate difference.
Categorical|What does Hamming distance count?|Positions where equal-length sequences differ.|What does cosine similarity compare?|The angle between nonzero vectors via normalized dot product.
Practice|What are L1 and L2 distances from (0,0) to (3,4)?|L1 is 7 and L2 is 5.|How many positions differ between 10110 and 10011?|Two positions, the third and fifth.
K-nearest neighbors
Prediction|How does standard k-NN classify a point?|Use the majority class among the k nearest training points.|How does unweighted k-NN regression predict?|Average the neighbors’ target values.
Choice of k|What is the risk of k = 1?|High sensitivity to noise and individual samples.|How do you choose k without using test labels?|Compare candidate values using validation or cross-validation.
Geometry|Why scale features for k-NN?|Large numeric ranges can dominate distances.|How does distance weighting change a vote?|Closer observations receive higher weights.
Practice|The nearest labels are A, B, B, A, A. Predict at k = 3.|B wins by two votes to one.|Neighbor targets are 4, 7 and 10. Predict their unweighted mean.|7.
Naive Bayes
Bayes rule|What is a class prior?|Probability of a class before observing the features.|What is the unnormalized class score?|P(c) times the product of feature likelihoods given c.
Assumptions|Which independence assumption is made?|Features are conditionally independent given the class.|Why can we ignore P(x) for class ranking?|It is the same positive denominator for every class.
Counts|What does Multinomial NB count in text?|Token frequencies, including repeated occurrences.|How does Bernoulli NB represent a token?|Presence or absence in a document.
Practice|Scores are 0.12 and 0.08. Normalize the first.|0.12 / 0.20 = 0.60.|A word occurs twice among 20 class tokens. With vocabulary 5 and add-one smoothing, find its likelihood.|(2 + 1) / (20 + 5) = 3/25.
Gaussian Naive Bayes
Distribution|What distribution models each feature within a class?|A univariate normal distribution.|Which parameters are estimated per feature and class?|A mean and a variance.
Density|What is the normal density exponent?|−(x − μ)² / (2σ²).|What is the normalizing factor?|1 / (σ√(2π)).
Stability|Why add a small positive variance floor?|To avoid division by zero for constant features.|Why use log likelihoods?|Summing logs reduces numerical underflow.
Practice|For μ = 10, σ = 2 and x = 14, what is the z-score?|2.|For equal variances and priors, means 3 and 8, which class wins at x = 7?|The class with mean 8, since it is closer.
Decision trees
Structure|What is stored at a decision node?|A feature test that routes observations to children.|What does a classification leaf provide?|A predicted class or a class distribution.
ID3|How is entropy computed in bits?|−Σ pᵢ log₂ pᵢ with zero terms omitted.|How does ID3 choose a split?|Maximize parent entropy minus weighted child entropy.
CART|How is Gini impurity calculated?|1 − Σ pᵢ².|Why prune a deep tree?|To reduce sensitivity to noise and improve generalization.
Practice|For equal binary class counts, find entropy and Gini.|Entropy is 1 bit and Gini is 0.5.|Parent entropy is 1 and two equally sized children have entropies 0 and 0.8. Find gain.|1 − 0.4 = 0.6 bits.
Classification metrics
Outcomes|What is a false positive?|An actual negative predicted positive.|What is a false negative?|An actual positive predicted negative.
Denominators|What does precision measure?|TP / (TP + FP), the correct fraction of positive predictions.|What does recall measure?|TP / (TP + FN), the fraction of positives detected.
Summary|How is F1 computed from counts?|2TP / (2TP + FP + FN) when defined.|Why can accuracy mislead on rare events?|Predicting the majority class can hide failure on minority cases.
Practice|TP = 30, FP = 10, FN = 20. Find precision and recall.|Precision is 75%, recall is 60%.|For TP = 30, FP = 10, FN = 20, find F1.|60 / 90 = 2/3.
ROC and thresholds
Axes|What is on the ROC horizontal axis?|False positive rate, FP / (FP + TN).|What is on the vertical axis?|True positive rate, also called sensitivity.
Thresholds|What happens to recall when a positive score threshold falls?|It increases or stays unchanged for fixed scores.|What happens to specificity when the threshold falls?|It decreases or stays unchanged.
Ranking|What does ROC AUC measure?|Probability of ranking a random positive above a random negative, counting ties as half.|What ROC AUC is expected from random ranking?|0.5.
Practice|With 8 false positives and 32 true negatives, find FPR.|8 / 40 = 0.2.|Positive scores 0.9, 0.6 and negative scores 0.7, 0.1. Find AUC.|Three of four pairs are ordered correctly, giving 0.75.
K-means clustering
Objective|What does k-means minimize?|Within-cluster sum of squared Euclidean distances to centroids.|How does a point receive its cluster?|Choose its nearest centroid.
Updates|How do you recompute a nonempty centroid?|Average each coordinate of assigned points.|When can Lloyd iterations stop?|When assignments stabilize or centroid movement is below tolerance.
Model choice|Why try multiple initializations?|Different starts can converge to different local solutions.|What is the elbow heuristic?|Choose k where further inertia reductions become much smaller.
Practice|Find the center of (1,2), (3,4) and (5,6).|(3,4).|For a cluster containing 1, 3 and 5, find its squared error.|8 around the mean 3.
Hierarchical clustering
Directions|How does agglomerative clustering start?|Each observation starts as a separate cluster.|What does a divisive method do?|Recursively splits larger clusters.
Linkage|How does single linkage compare clusters?|Minimum distance between their members.|How does complete linkage compare clusters?|Maximum distance between their members.
Interpretation|What does a dendrogram show?|Nested merges or splits at their linkage heights.|What does Ward linkage minimize per merge?|Increase in within-cluster sum of squares.
Practice|For clusters {1,3} and {6,8}, find single linkage.|3 between 3 and 6.|For clusters {1,3} and {6,8}, find average linkage.|(5 + 7 + 3 + 5) / 4 = 5.
DBSCAN
Parameters|What does ε specify?|The radius used to define a local neighborhood.|What does MinPts specify?|Minimum neighborhood size for a core point, including itself here.
Point roles|When is a point a border point?|It is non-core but within ε of a core point.|What is noise?|A point that belongs to no density-connected cluster.
Behavior|Why can DBSCAN find curved clusters?|It chains density-connected neighborhoods without centroid boundaries.|Why can varying densities be difficult?|A single radius may merge dense regions or fragment sparse ones.
Practice|With MinPts = 4, is a point with three other neighbors core?|Yes, it counts itself for four total.|What happens when no point has enough neighbors to be core?|There are no core points and all points are noise.
Gaussian mixtures and EM
Mixtures|What defines a Gaussian mixture component?|A mean, covariance and mixing weight.|What must be true of mixing weights?|They are nonnegative and sum to one.
Expectation|What is a responsibility?|The posterior probability a component generated a given point.|How are responsibilities normalized?|Divide each weighted component density by their sum.
Maximization|How does EM update a mean?|Use the responsibility-weighted average of the data.|How does EM update a mixing weight?|Divide the component’s total responsibility by sample count.
Practice|Weighted densities are 0.18 and 0.12. Find the first responsibility.|0.6.|Points 2 and 8 have weights 0.75 and 0.25. Find their weighted mean.|3.5.
Clustering evaluation
Internal scores|What is the silhouette formula?|For within-cluster mean distance a and nearest other-cluster mean b, use (b − a) / max(a,b) when defined.|What does a negative silhouette suggest?|The point is closer on average to another cluster.
Separation|What does the Dunn index compare?|Minimum intercluster separation to maximum cluster diameter.|Which direction is preferred for the Dunn index?|Higher values favor separation and compactness.
External scores|What does the Rand index count?|Fraction of pairs with matching same-or-different decisions in two partitions.|Why adjust the Rand index?|To account for agreement expected by chance.
Practice|For a = 2 and b = 5, calculate silhouette.|(5 − 2) / 5 = 0.6.|Two clusters have majority counts 8 and 6 among 20 observations. Find purity.|(8 + 6) / 20 = 0.7.`;
const mlSubject = "Machine Learning";
function mlDecks() {
  let lines = courseText.split("\n"),
    sets = [];
  while (lines.length) {
    let name = lines.shift(),
      cards = [];
    for (let j = 0; j < 4; j++) {
      let [topic, ...pairs] = lines.shift().split("|");
      for (let k = 0; k < 4; k += 2)
        cards.push({
          topic,
          q: pairs[k],
          a: pairs[k + 1],
          source: pairs[k] + " " + pairs[k + 1],
          ref: name + " · " + topic,
        });
    }
    sets.push({ name, subject: mlSubject, date: "", cards, builtin: true });
  }
  return sets;
}
function initTopics() {
  if (!state.outlineVersion) {
    const fresh = !state.sets.some((d) => d.subject === mlSubject);
    if (fresh) {
      const set = state.sets.find((x) => x.sample && x.name === mlSubject);
      if (set) set.name = "Original ML sample · saved progress";
      state.sets.push(...mlDecks());
    }
    state.outlineVersion = 1;
  }
  let i = state.sets.findIndex((x) => x.subject === mlSubject);
  if (i < 0) i = state.sets.findIndex((x) => x.subject);
  if (i >= 0) {
    if (!state.sets[state.id]?.subject) state.id = i;
    mode = 4;
  }
}
function subjects() {
  return [...new Set(state.sets.map((d) => d.subject).filter(Boolean))];
}
function subjectNav() {
  return (
    "<div class=label>Subjects</div>" +
    subjects()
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
  const sets = members(),
    count = sets.reduce((s, d) => s + d.cards.length, 0),
    tested = sets.filter((d) => d.history?.length).length,
    missing = state.gaps?.find((x) => x.name === deck.subject)?.topics || [];
  return `<div class="row between wrap"><h1>${esc(deck.subject)}</h1>${btn("Add topics", "upload(true)", "plus", "outline")}</div>
 <p class=muted>${sets.length} topics · ${count} flashcards · ${sets.length} mind maps · ${sets.length} mock tests</p>
 <div class="row between"><b>${tested} of ${sets.length} topics tested</b>${btn(deck.date || "Set exam date", "setSubjectDate()", "calendar-days", "date")}</div>
 <div class=progress><div style="width:${(tested * 100) / sets.length}%"></div></div>
 ${missing.length ? "<div class=box><b>Needs notes</b><p>" + missing.map(esc).join(" · ") + "</p></div>" : ""}
 <div class="row between wrap toolsRow"><input type=search placeholder="Find a topic" aria-label="Find a topic" oninput="filterTopics()" id=findTopic><select id=coverage aria-label="Coverage" onchange="filterTopics()"><option value=all>All topics</option><option value=new>Untested</option><option value=miss>Missed cards</option></select></div>
 <div class=topics>${sets
   .map((d, k) => {
     const i = state.sets.indexOf(d),
       t = d.history?.[0],
       seen = d.cards.filter((x) => x.level != null).length;
     return `<article class="panel topic" data-index="${i}"><div class="row between"><span class=tile style="background:${colors[k % 4]}">${ic(["book-open", "network", "chart-no-axes-column", "brain"][k % 4])}</span><small>${d.run ? "Test in progress" : t ? "Latest test · " + t.score + "/" + t.total : "Untested"}</small></div>
 <h3>${esc(d.name)}</h3><small>${seen} of ${d.cards.length} cards reviewed · ${new Set(d.cards.map((c) => c.topic)).size} branches</small>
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
    esc(deck.name) +
    "</div><div class=treeGrid>" +
    [...new Set(deck.cards.map((c) => c.topic))]
      .map(
        (t, i) =>
          `<div class="panel treeNode" style="--tone:${colors[i % 4]}"><b>${esc(t)}</b>${deck.cards.map((c, j) => (c.topic === t ? `<details><summary>${esc(c.q)}</summary><p>${esc(c.a)}</p>${btn("Practice card", "jump(" + j + ")", "layers", "outline")}</details>` : "")).join("")}</div>`,
      )
      .join("") +
    "</div>"
  );
}
function splitSubject(pages, name, date, outline) {
  const clean = (s) =>
    s
      .trim()
      .replace(/^(?:#+\s*|[-•*]\s+|\d+[.)]\s*|topic\s*\d*\s*[:.-]\s*)/i, "")
      .replace(/:$/, "")
      .trim();
  const wanted = [...new Set(outline.split("\n").map(clean).filter(Boolean))];
  let groups = new Map(),
    current = "",
    lastFile = "";
  for (let p of pages) {
    const file = p.ref
      .replace(/ · (Page|Slide) \d+$/, "")
      .replace(/\.[^.]+$/, "");
    if (lastFile !== file) {
      current = wanted.find((x) => norm(file) === norm(x)) || file;
      lastFile = file;
    }
    let segment = [];
    function flush() {
      let text = segment.join("\n").trim();
      segment = [];
      if (!text) return;
      let k = norm(current);
      if (!groups.has(k))
        groups.set(k, { name: current, subject: name, date, pages: [] });
      groups.get(k).pages.push({ ref: p.ref, text });
    }
    for (let line of p.text.split("\n")) {
      let h = clean(line),
        match = wanted.find((x) => norm(x) === norm(h));
      if (
        h &&
        (match || /^\s*(?:#{1,2}\s+|topic\s*\d*\s*[:.-]\s*)/i.test(line))
      ) {
        flush();
        current = match || h;
      } else segment.push(line);
    }
    flush();
  }
  let sets = [],
    missing = [...wanted];
  for (let group of groups.values()) {
    let cards = generate(group.pages);
    if (!cards.length) cards = group.pages.flatMap((p) => blanks(p));
    if (!cards.length) {
      if (!missing.includes(group.name)) missing.push(group.name);
      continue;
    }
    group.cards = cards;
    sets.push(group);
    missing = missing.filter((x) => norm(x) !== norm(group.name));
  }
  return { sets, missing };
}
let stagedTopics;
function previewTopics(pages, name, date, outline) {
  const { sets, missing } = splitSubject(pages, name, date, outline);
  if (!sets.length)
    throw Error(
      "No readable topic content. Add definitions beneath each heading.",
    );
  stagedTopics = { sets, missing, name };
  modal(
    "Review your syllabus",
    `<p>${esc(name)} · ${sets.length} topic decks</p><p class=muted>Each deck gets its own mind map and mock test. Rename topics before saving. A matching name adds cards to the existing topic.</p>
 ${missing.length ? "<p>Needs notes · " + missing.map(esc).join(" · ") + "</p>" : ""}
 <form onsubmit="event.preventDefault();commitTopics()">${sets.map((d, i) => "<label>" + d.cards.length + " cards" + (d.cards.length === 1 ? " · Written test only" : "") + '<input required maxlength=140 id="unit' + i + '" value="' + esc(d.name) + '"></label>').join("")}<p id=importIssue></p><button class=dark>Save topics</button></form>`,
  );
}
function commitTopics() {
  let { sets, missing, name } = stagedTopics,
    copy = structuredClone(state);
  for (let [i, d] of sets.entries()) {
    let title = $("#unit" + i).value.trim();
    if (!title) return;
    let old = copy.sets.find(
      (x) => x.subject === name && norm(x.name) === norm(title),
    );
    if (!old) copy.sets.push({ ...d, name: title });
    else {
      const prev = new Set(old.cards.map((c) => norm(c.q) + "|" + norm(c.a)));
      old.cards.push(
        ...d.cards.filter((c) => !prev.has(norm(c.q) + "|" + norm(c.a))),
      );
      old.pages = [...(old.pages || []), ...d.pages];
    }
  }
  copy.gaps = copy.gaps || [];
  let g = copy.gaps.find((x) => x.name === name);
  if (!g) {
    g = { name, topics: [] };
    copy.gaps.push(g);
  }
  g.topics = [...new Set([...g.topics, ...missing])].filter(
    (t) =>
      !copy.sets.some((x) => x.subject === name && norm(x.name) === norm(t)),
  );
  if (
    account
      ? new Blob([JSON.stringify(copy)]).size > 1899800
      : JSON.stringify(copy).length > 2450000
  ) {
    $("#importIssue").textContent = "Workspace too large. Try fewer chapters.";
    return;
  }
  state = copy;
  stagedTopics = null;
  openTopic(
    state.sets.findIndex((x) => x.subject === name),
    4,
  );
}
