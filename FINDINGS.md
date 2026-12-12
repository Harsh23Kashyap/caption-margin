# What the ε grid leaves out

We investigated the geometric feature detector in Kim, Choi, Kim, Setlur and Agrawala’s *EmphasisChecker*. The released JavaScript detector evaluates a sequence of RDP simplifications with ε step 0.02. The paper describes step 0.01. Both are approximations to the continuous interval over which an RDP point or trend survives.

Our application direction is a chart-caption review desk: select an intended feature, inspect whether it survives different chart geometries, and export an editorial note. That direction builds on the paper’s existing authoring interface and its supplement’s aspect-ratio analysis. We do not claim to have invented geometry-sensitive prominence or measured better captions.

## The original experiment failed independent validation

The first registered suite had 576 authored cases. Its native execution completed, but the independent direct-RDP interval checker stopped at case 16. Nearly tied distances in a symmetric curve selected different recursive splits under the independently expressed floating-point arithmetic. The discrepancy changed some feature lifetimes by about 0.00085, exceeding the registered 1e-10 check tolerance.

All original records and the first checker failure remain saved. There is no validated full summary for this original suite, and no general exactness claim is supported. We did not change either distance formula to make this check pass.

There was also an earlier loading failure before case 0. Our bridge incorrectly concatenated separate browser scripts, allowing the utility file’s strict directive to affect a detector script that uses implicit globals. Evaluating the unchanged files separately corrected that harness issue. Its failure is retained in `results/attempt-01-load-strict/`.

## A separate asymmetric followup passed

After that failure, we registered a new population before scoring it: twelve curve families, four new variants, lengths 53 and 103, and four aspect ratios. A declared SHA256 perturbation of at most 1e-6 per point breaks exact symmetries. These are 384 new authored cases, not a repair or successful rerun of the original population.

The algorithms stayed unchanged. The continuous calculation computes a split hierarchy once and derives point/trend lifetimes. The reference independently integrates direct RDP outputs over critical ε intervals. Neither uses human prominence labels.

| Followup quantity | Released JavaScript | Finer-grid source variant | Continuous calculation |
| --- | ---: | ---: | ---: |
| Mean absolute geometric feature-score error | 0.0034256600 | 0.0007882263 | 1.2911e-17 |
| Cases with a different top-five feature set from the reference | 193/384 | 39/384 | 0/384 |
| Finite-segment distance evaluations | 156,259 | 17,100,592 | 183,284 |

The fine-grid control changes only the released ε step to 0.001 and disables the preliminary simplification. It is a modified source control, not the original release. The continuous method used about 17.3% more distance evaluations than the release, and about 98.9% fewer than the fine grid. These counts exclude other operations and do not establish elapsed-time speedups.

The maximum independent point/trend lifetime discrepancy in this followup was 1.3878e-16. Doubling both chart dimensions preserved all returned native outputs and operation counts in all 384 cases. Changing the aspect ratio is deliberately a different geometry and is not expected to preserve feature rankings.

Top-five disagreement is numerical disagreement with this reference. Quantized scores create ties, so the comparison uses a declared common tie ordering. The comparison does not show that a different top-five set is perceptually preferable or that the original authors made caption errors.

## What was executed and what remains open

We loaded the unchanged current JavaScript detector, its RDP helper and utility file at revision `b53de8217c55e00c4285831db858442e7da91114`. We did not execute the NLP extractor, reproduce the original perception study, evaluate arbitrary captions, or run the Python detector as a second native arm. We read the Python detector to identify its different line-distance implementation; its geometric behavior is outside this experiment.

The followup reproduced four artifacts byte for byte: native records, completion record, independent per-case comparisons and summary. The original symmetric population remains an explicit limitation. A future robust implementation would need a registered tie policy and validation on both symmetric and asymmetric curves; that experiment has not been run.

The proposed website will distinguish manual caption targets from parsed text, show the two populations separately, and retain the failed validation witness. It is not yet built or deployed.
