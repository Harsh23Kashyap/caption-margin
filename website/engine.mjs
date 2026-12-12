export const key = (f) => `${f.kind}:${f.a}:${f.b}`;
export function ranking(features, target) {
  const i = features.findIndex((f) => key(f) === key(target));
  return { rank: i < 0 ? null : i + 1, score: i < 0 ? 0 : features[i].score };
}
export function label(target, dates) {
  return target.kind === "point"
    ? `Point · ${dates[target.a]}`
    : `Trend · ${dates[target.a]} to ${dates[target.b]}`;
}
export function review(group, caseIndex, method, target, caption, note) {
  return {
    study: "384-case asymmetric followup",
    source_revision: "b53de8217c55e00c4285831db858442e7da91114",
    authored_series: {
      family: group.family,
      variant: group.variant,
      n: group.n,
      dates: group.dates,
      values: group.values,
      y_range: group.y_range,
    },
    selected_case: group.cases[caseIndex],
    method,
    manual_target: target,
    target_across_ratios: group.cases.map((c) => ({
      case_id: c.id,
      ratio: c.aspect_ratio,
      ...ranking(c.methods[method].features, target),
    })),
    caption_draft: caption,
    review_note: note,
    scope:
      "Manual target, no NLP extraction. Numerical feature lifetimes on authored curves; original symmetric-suite validation failed. No reader-perception or caption-quality gain established.",
  };
}
export function curveCSV(group) {
  return (
    "date,value\n" +
    group.dates.map((date, i) => `${date},${group.values[i]}`).join("\n") +
    "\n"
  );
}
export function featureCSV(group) {
  return (
    "case_id,aspect_ratio,method,kind,start_index,end_index,score\n" +
    group.cases
      .flatMap((c) =>
        Object.entries(c.methods).flatMap(([m, v]) =>
          v.features.map((f) =>
            [c.id, c.aspect_ratio, m, f.kind, f.a, f.b, f.score].join(","),
          ),
        ),
      )
      .join("\n") +
    "\n"
  );
}
