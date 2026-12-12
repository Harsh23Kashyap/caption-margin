# Continuous feature lifetimes — prospective numerical study

Frozen before any scored case execution on 13 December 2026.

Related work: Kim, Choi, Kim, Setlur and Agrawala, *EmphasisChecker: A Tool for Guiding Chart and Caption Emphasis*, IEEE VIS 2023 / TVCG 2024. Tested release b53de8217c55e00c4285831db858442e7da91114. The supplement already studies aspect ratios and RDP artifacts; neither is claimed as new here.

Question: how much do the released discrete ε grid and preliminary simplification change feature scores and rankings relative to continuous RDP lifetimes on the same normalized geometry? Can an exact split-tree calculation remove that numerical approximation without repeated ε sweeps?

Population: all 576 authored cases in INPUTS.json, from twelve declared curve families, four parameter variants, three lengths (49, 51, 101), and four width/height ratios (0.5, 1, 2, 4). No human labels, external caption dataset, fitted model or claim about readers. The 50-point preliminary-simplification boundary is included prospectively, not selected from results.

Arms:

1. Unchanged released JavaScript detector and supplied RDP helper, privately loaded at their pinned source hashes. Retain complete returned outputs, errors and negative scores. For top-five comparison use the positive-score filter used by the released controls.
2. Strong finer-grid source variant: only set ε step to 0.001 and disable the preliminary >50-point simplification. This is a documented source modification, not the unchanged release or the paper's algorithm implementation.
3. Own continuous split-tree calculation on original normalized points. At each recursive split, choose the first farthest point using distance to the finite line segment, as in the JavaScript helper. Interior-point lifetime is the minimum split distance on its ancestor path, capped at 0.25. Endpoints carry cap 0.25 but are excluded from point-feature ranking. A trend's lifetime is the minimum endpoint lifetime minus the maximum lifetime of interior points, clipped at zero. Positive features are ranked by score descending, point before trend on exact ties, then endpoint index. This computes a geometric quantity, not validated perceptual prominence.

Independent reference: direct recursive RDP on original points at all distinct split-event interval midpoints. Integrate the measure of ε in (0, 0.25) for which each interior point or adjacent pair exists. Reconstruct distances independently in Python using projection and clamping; do not import the candidate engine or native helper. Compare all point/trend lifetimes with tolerance 1e-10 and directly inspect near-critical boundaries. This independently checks the split-tree shortcut; it is not an external human ground truth.

Primary: mean absolute score error over the union of positive feature identities, assigning absent features zero, native versus exact reference; compare own candidate and finer grid on the same quantity. Also report top-five set disagreement, distinguishing ties by an explicit common deterministic ranking. A source top-five mismatch is numerical disagreement, not an authoring mistake.

Secondary: source-variant error, native preliminary-simplification omissions, per-family/per-size/per-ratio outcomes, exact versus sweep distance-operation counts (not wall-clock speed), and similarity-scale invariance under dimensions ×2. Do not claim invariance across changed aspect ratios; the geometry changes by design.

All full results, errors and null findings retained. No tuning after inspection. If an arm fails, record the first failure and stop that execution rather than silently substitute. Fix only a demonstrated harness/serialization issue with an explicit record; scientific changes require a separate prospective protocol. Fresh native rerun must match numerical records and summary bytes. Before publication, independently validate inputs, native source hashes, candidate/reference agreement, summary arithmetic and all public projections.

Application: an editorial chart-review desk with exact/source/fine-grid feature overlays, aspect-ratio comparison, explicit manually selected caption targets, review notes and source-bound export. It must not pretend to parse unrestricted text or provide human-tested caption-quality judgments. Unknown or weak features remain visible. Source implementation and paper files stay private because no root license was present in the observed tree; public artifacts contain our own code, authored data, numerical results and source provenance.
