# Caption Margin

A chart-caption review desk related to Kim, Choi, Kim, Setlur and Agrawala’s [EmphasisChecker](https://dhkim16.github.io/emphasis-checker/).

[Open the interactive study](https://harsh23kashyap.github.io/caption-margin/)

Select a chart feature manually, reshape the plot, compare three saved geometric feature calculations, and export the data and editorial review. Captions are drafts, not parsed or graded text. All 384 followup cases are available; chart geometry, source scores and weak or absent targets remain explicit.

The original 576-case suite completed native execution but failed independent validation near tied RDP splits. We preserved the failure and registered a separate 384-case asymmetric followup before scoring. That followup agreed with an independently expressed direct-RDP interval reference; four fresh artifacts reproduced byte for byte. It does not resolve the original failure or establish improved reader perception or caption quality.

See [findings](FINDINGS.md), [original protocol](PROTOCOL.md), [followup protocol](HOLDOUT_PROTOCOL.md), [reading scope](PAPER_READ_COVERAGE.json), [first failure](FIRST_FAILURE.md), [fresh reproduction](FRESH_REPRODUCTION.json), and [interface checks](LOCAL_QA.md). FINDINGS.md was sealed at the research stage; its closing website-status sentence describes that point in time. This README records the later application release.

## Verify saved evidence

Python 3.12+ and Node 24 are sufficient. These checks use saved outputs and do not acquire upstream files or execute its NLP backend:

```sh
python study/check.py results/holdout-native HOLDOUT_INPUTS.json
python study/check_site.py
python study/check_manifest.py
node study/check_engine.mjs
```

The independent check intentionally defaults to the original suite when run without arguments; that check fails on the preserved case. Use the explicit followup command above for the validated population. A passing followup check must never be reported as validation of the original suite.

Serve website/ over HTTP. The application verifies index and lazy group hashes and supports retry after failed requests. It has no server, analytics or remote inference. Caption drafts and review notes use browser-local storage. Google Fonts is an external presentation dependency; its responses are outside the pinned first-party release manifest.

## Native execution

Source revision: dhkim16/EmphasisChecker-release b53de8217c55e00c4285831db858442e7da91114. SOURCE_HASHES.json records privately acquired files. The source bridge evaluates unchanged files in separate VM scripts, matching browser script scope. The fine-grid control makes two declared modifications, ε step 0.001 and disabled preliminary simplification. The continuous calculation and Python interval reference are our own implementations.

The source cache is excluded from Git. No root license declaration appeared in the observed upstream tree, so this repository does not redistribute the upstream implementation, paper or supplemental archive. It contains our authored inputs, protocols, numerical outputs, checkers and interface, with attribution and limitations retained. No professor endorsement, admission, funding or advising availability is implied.
