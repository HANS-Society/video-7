# Who’s bringing the cups? · A HANS Society film

Follow a striped paper cup from a picnic sketch to a working app. Animate one film for phone and wide screens. A second member watches both cuts.

A HANS Society video build. Accepted work earns UBAI.

- Tasks: `tasks/`. Each brief gives its allowed paths, tests, time limit and UBAI.
- Open the work desk at https://app.joinhans.io/factory
- Spec: `SPEC.md`. Rules, rubrics and terms: https://github.com/HANS-Society/factory
- Before marking a pull request ready: `node .factory/gate.mjs --task <KEY>`
- The gate's rules for each task are in `policy.json` on the branch `policy`, not on `main`. Only HANS changes them. The
  gate fetches them by itself, so it needs the network.
- A second member watches the full cut and records the review before grading.

## How it is graded

HANS grades each build task out of 100 on its own. They are paid once every one has 90 or more and HANS approves the
payout: a build task at its own grade, any other task at the competition's grade, the average of those grades by
their UBAI. Under 90 a build task is fixed, or set aside and built again by someone else, and then its UBAI pays for
that.

All rights reserved by HANS Society. Contributions are made under the Factory terms (`TERMS.md`).
