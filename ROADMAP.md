# Roadmap

The repository is at the reference-harness stage. Checked items exist; unchecked items are proposed work.

- [x] Public project page, draft study protocol, and contribution process.
- [x] Three task-oracle DFAs, minimization, canonicalization, and exact equivalence.
- [x] Relabeling/redundancy controls, negative controls, tests, and CI.
- [x] A manifest enumerator for the 27 planned task-specific training runs.
- [ ] Resolve the draft protocol's compute, data, training, extraction, and statistical settings.
- [ ] Implement a tiny causal-transformer training recipe and measure compute/memory.
- [ ] Implement checkpoint provenance, separate data splits, and activation capture.
- [ ] Implement hidden-state extraction and a behavioral distillation baseline.
- [ ] Define and validate state patching, alignment, and intervention transfer.
- [ ] Add a second internal extraction approach and extraction-bias controls.
- [ ] Freeze an immutable registration and launch the controlled pilot.
- [ ] Publish all eligible, failed, and negative runs with denominators and uncertainty.
- [ ] Expand to pretrained models and tasks requiring richer abstraction classes.

Suggested first contribution: one tiny model adapter that predicts task outputs and exposes one documented activation site. Include a runnable recipe and observed runtime; keep that engineering smoke test separate from the 100–300M parameter research pilot.
