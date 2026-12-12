# First execution failure

The first scored-run invocation stopped before case 0. Our VM bridge concatenated the utility file, which starts with a strict-mode directive, and the detector into one script. This incorrectly imposed utility strict mode on the separate browser detector script, whose original implementation uses implicit globals. `data_range` therefore raised ReferenceError. No scored cases completed and no outcomes were inspected.

The bridge now evaluates each unchanged file as a separate script, matching separate HTML script tags. No source code, inputs, candidate method or scoring rule changed. The first failure and empty partial output remain in results/attempt-01-load-strict/.
