import {
  key,
  ranking,
  label,
  review,
  curveCSV,
  featureCSV,
} from "./engine.mjs";
const $ = (id) => document.getElementById(id);
const controls = ["family", "variant", "samples", "method"].map($);
const ratioButtons = Array.from(document.querySelectorAll("[data-ratio]"));
const methodNames = {
  native: "Released detector",
  fine: "Finer-grid source variant",
  continuous: "Continuous calculation",
};
let index,
  group,
  ratio = 2,
  target,
  loadNumber = 0,
  timer = null,
  tourCount = 0;
const cache = new Map();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const text = (id, value) => {
  $(id).textContent = value;
};
const score = (v) => (v < 0.00001 ? v.toExponential(2) : v.toFixed(5));
function lock(value) {
  for (const c of controls) c.disabled = value;
  for (const b of ratioButtons) b.disabled = value;
  $("failure-button").disabled = value;
}
async function verified(file, expected) {
  const r = await fetch(file, { cache: "no-cache" });
  if (!r.ok) throw Error(`Evidence request returned ${r.status}`);
  const bytes = await r.arrayBuffer();
  if (expected) {
    const hash = Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
    if (hash !== expected) throw Error("Evidence hash did not match");
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
function report(error) {
  text(
    "loading",
    `Could not verify this evidence. ${error.message}. Saved controls are unavailable until it loads.`,
  );
  $("retry").hidden = false;
  $("work").hidden = true;
  lock(true);
}
async function loadGroup() {
  stop();
  const nonce = ++loadNumber;
  lock(true);
  $("work").hidden = true;
  $("retry").hidden = true;
  text("loading", "Loading and verifying the selected curve…");
  try {
    const meta = index.groups.find(
      (g) =>
        g.family === Number($("family").value) &&
        g.variant === Number($("variant").value) &&
        g.n === Number($("samples").value),
    );
    if (!meta) throw Error("Unknown curve selection");
    const data =
      cache.get(meta.file) || (await verified(meta.file, meta.sha256));
    if (nonce !== loadNumber) return;
    cache.set(meta.file, data);
    group = data;
    target = { ...group.cases[ratio].methods[$("method").value].features[0] };
    target = { kind: target.kind, a: target.a, b: target.b };
    $("work").hidden = false;
    lock(false);
    text("loading", "Saved curve and detector records verified.");
    render();
  } catch (error) {
    if (nonce === loadNumber) report(error);
  }
}
function selected() {
  return group.cases[ratio];
}
function method() {
  return $("method").value;
}
function setTarget(f) {
  stop();
  target = { kind: f.kind, a: f.a, b: f.b };
  text("target-error", "");
  render();
}
function draw() {
  const canvasWidth =
    $("chart").clientWidth < 450
      ? 390
      : $("chart").clientWidth < 600
        ? 470
        : 650;
  const canvasHeight = canvasWidth < 600 ? 350 : 410;
  $("chart").setAttribute("viewBox", `0 0 ${canvasWidth} ${canvasHeight}`);
  const row = selected(),
    r = row.aspect_ratio,
    availableWidth = canvasWidth - 110,
    availableHeight = canvasHeight - 118;
  let width = availableWidth,
    height = width / r;
  if (height > availableHeight) {
    height = availableHeight;
    width = height * r;
  }
  const left = 62 + (availableWidth - width) / 2,
    top = 28 + (availableHeight - height) / 2;
  const x = (i) => left + (i / (group.n - 1)) * width,
    y = (v) =>
      top +
      height -
      ((v - group.y_range.min) / (group.y_range.max - group.y_range.min)) *
        height;
  const points = group.values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const ranks = ranking(row.methods[method()].features, target);
  const targetShape =
    target.kind === "point"
      ? `<circle cx="${x(target.a)}" cy="${y(group.values[target.a])}" r="7" fill="var(--white)" stroke="var(--coral)" stroke-width="3"/>`
      : `<polyline points="${group.values
          .slice(target.a, target.b + 1)
          .map((v, j) => `${x(target.a + j)},${y(v)}`)
          .join(
            " ",
          )}" fill="none" stroke="var(--coral)" stroke-width="4"/><circle cx="${x(target.a)}" cy="${y(group.values[target.a])}" r="5" fill="var(--coral)"/><circle cx="${x(target.b)}" cy="${y(group.values[target.b])}" r="5" fill="var(--coral)"/>`;
  $("chart").innerHTML =
    `<title id="chart-title">${index.families[group.family]} at width-to-height ratio ${r}</title><desc id="chart-desc">${group.n} authored points. Manual target: ${label(target, group.dates)}. ${methodNames[method()]} rank ${ranks.rank ?? "absent"}, score ${ranks.score}. Exact values are available in the underlying data table and downloads.</desc><rect x="${left}" y="${top}" width="${width}" height="${height}" fill="var(--white)" stroke="var(--rule)"/><line x1="${left}" x2="${left + width}" y1="${top + height / 2}" y2="${top + height / 2}" stroke="var(--rule)" stroke-dasharray="3 6"/><polyline points="${points}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>${targetShape}<text x="${left - 10}" y="${top + 5}" text-anchor="end" fill="var(--ink)">${group.y_range.max.toFixed(2)}</text><text x="${left - 10}" y="${top + height}" text-anchor="end" fill="var(--ink)">${group.y_range.min.toFixed(2)}</text><text x="${left}" y="${top + height + 24}" fill="var(--ink)">0</text><text x="${left + width}" y="${top + height + 24}" text-anchor="end" fill="var(--ink)">${group.n - 1}</text><text x="${canvasWidth / 2}" y="${canvasHeight - 20}" text-anchor="middle" fill="var(--muted)">Sample index · ${group.dates[0]} to ${group.dates.at(-1)}</text>`;
}
function render() {
  if (!group) return;
  const c = selected(),
    features = c.methods[method()].features;
  text(
    "case-label",
    `FOLLOWUP CASE ${c.id + 1}/384 · ${group.n} POINTS · ${methodNames[method()]}`,
  );
  ratioButtons.forEach((b, i) =>
    b.setAttribute("aria-pressed", String(i === ratio)),
  );
  draw();
  $("features").replaceChildren();
  features.slice(0, 5).forEach((f, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-pressed", String(key(f) === key(target)));
    for (const value of [
      String(i + 1),
      label(f, group.dates),
      score(f.score),
    ]) {
      const span = document.createElement("span");
      span.textContent = value;
      b.append(span);
    }
    b.addEventListener("click", () => setTarget(f));
    $("features").append(b);
  });
  text("target-label", label(target, group.dates));
  const current = ranking(features, target);
  text(
    "target-verdict",
    current.rank
      ? `Rank ${current.rank} · score ${score(current.score)}. ${current.rank <= 5 ? "This target is in the saved top five." : "This target is outside the saved top five."}`
      : "This target is absent from the saved positive-score ranking. Its score is shown as 0 for comparison.",
  );
  for (const id of ["start", "end"]) $(id).max = group.n - 1;
  $("start").value = target.a;
  $("end").value = target.b;
  $("ratio-rows").innerHTML = group.cases
    .map((row, i) => {
      const q = ranking(row.methods[method()].features, target);
      return `<tr${i === ratio ? ' aria-current="true"' : ""}><th scope="row">${["1:2", "1:1", "2:1", "4:1"][i]}${i === ratio ? " · current" : ""}</th><td>${q.rank ?? "Absent"}</td><td>${score(q.score)}</td><td>${q.rank && q.rank <= 5 ? "Yes" : "No"}</td></tr>`;
    })
    .join("");
  $("data-rows").innerHTML = group.values
    .map(
      (v, i) =>
        `<tr><th scope="row">${i}</th><td>${group.dates[i]}</td><td>${v}</td></tr>`,
    )
    .join("");
}
function stop() {
  if (timer !== null) clearInterval(timer);
  timer = null;
  $("tour").textContent = reduced.matches
    ? "Next chart shape"
    : "Play four shapes";
}
function shape(i, manual = true) {
  if (manual) stop();
  ratio = i;
  render();
}
ratioButtons.forEach((b, i) => b.addEventListener("click", () => shape(i)));
for (const id of ["family", "variant", "samples"])
  $(id).addEventListener("change", loadGroup);
$("method").addEventListener("change", () => {
  stop();
  render();
});
$("apply-target").addEventListener("click", () => {
  const a = Number($("start").value),
    b = Number($("end").value);
  if (
    !$("start").value ||
    !$("end").value ||
    !Number.isInteger(a) ||
    !Number.isInteger(b) ||
    a < 0 ||
    b < a ||
    b >= group.n
  ) {
    text(
      "target-error",
      `Use whole sample indices from 0 to ${group.n - 1}, with start no later than end.`,
    );
    return;
  }
  setTarget({ kind: a === b ? "point" : "trend", a, b });
});
$("reset").addEventListener("click", () =>
  setTarget(selected().methods[method()].features[0]),
);
$("tour").addEventListener("click", () => {
  if (reduced.matches) {
    shape((ratio + 1) % 4);
    text(
      "tour-status",
      "Static next view; reduced-motion preference detected.",
    );
    return;
  }
  if (timer !== null) {
    stop();
    text("tour-status", "Tour paused.");
    return;
  }
  tourCount = 1;
  shape(0, false);
  text("tour-status", "View 1 of 4");
  $("tour").textContent = "Pause shape tour";
  timer = setInterval(() => {
    shape(tourCount, false);
    tourCount++;
    text("tour-status", `View ${tourCount} of 4`);
    if (tourCount === 4) {
      stop();
      text("tour-status", "Tour complete · four views shown.");
    }
  }, 1100);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
new IntersectionObserver(
  (entries) => {
    if (!entries[0].isIntersecting) stop();
  },
  { threshold: 0.05 },
).observe($("chart"));
reduced.addEventListener("change", stop);
stop();
function saveText() {
  try {
    localStorage.setItem(
      "caption-margin-review",
      JSON.stringify({ caption: $("caption").value, note: $("note").value }),
    );
    text("storage", "Draft and note saved on this device.");
  } catch {
    text(
      "storage",
      "Local storage is unavailable. Download your review to keep it.",
    );
  }
}
for (const id of ["caption", "note"]) $(id).addEventListener("input", saveText);
try {
  const saved = JSON.parse(
    localStorage.getItem("caption-margin-review") || "{}",
  );
  $("caption").value = saved.caption || "";
  $("note").value = saved.note || "";
} catch {
  text(
    "storage",
    "Saved text could not be read. You can still write and download a review.",
  );
}
function download(name, body, type) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$("export-review").addEventListener("click", () =>
  download(
    "caption-margin-review.json",
    JSON.stringify(
      review(
        group,
        ratio,
        method(),
        target,
        $("caption").value,
        $("note").value,
      ),
      null,
      2,
    ) + "\n",
    "application/json",
  ),
);
$("export-curve").addEventListener("click", () =>
  download("caption-margin-curve.csv", curveCSV(group), "text/csv"),
);
$("export-features").addEventListener("click", () =>
  download("caption-margin-features.csv", featureCSV(group), "text/csv"),
);
$("failure-button").addEventListener("click", async () => {
  const b = $("failure-button");
  b.disabled = true;
  try {
    const d = await verified(
      index.original_failure.file,
      index.original_failure.sha256,
    );
    const root = $("failure-witness");
    root.replaceChildren();
    for (const line of [
      `Original case ${d.case} (zero-based) · family ${d.input.family}, variant ${d.input.variant}, ${d.input.n} points, aspect ratio ${d.input.aspect_ratio}.`,
      `Candidate-only features: ${d.candidate_only.join(", ")}.`,
      `Reference-only features: ${d.reference_only.join(", ")}.`,
      `This unresolved validation failure is preserved alongside the separately registered asymmetric followup.`,
    ]) {
      const p = document.createElement("p");
      p.textContent = line;
      root.append(p);
    }
    root.hidden = false;
  } catch (error) {
    text(
      "failure-witness",
      `Could not load the failure witness: ${error.message}. Press the button to retry.`,
    );
    $("failure-witness").hidden = false;
  } finally {
    b.disabled = false;
  }
});
async function init() {
  lock(true);
  try {
    const pin = await verified("index-pin.json");
    index = await verified("index.json", pin.sha256);
    $("family").replaceChildren();
    index.families.forEach((name, i) => {
      const option = document.createElement("option");
      option.value = i;
      option.textContent = name;
      $("family").append(option);
    });
    $("family").value = "4";
    await loadGroup();
  } catch (error) {
    report(error);
  }
}
$("retry").addEventListener("click", () => (index ? loadGroup() : init()));
init();

window.addEventListener("resize", () => {
  if (group) draw();
});
