# Symbolic Convergence

**Do independently trained small language models develop equivalent symbolic abstractions?**

An open research project studying behavioral, representational, and causal convergence under fixed extraction procedures. We sample model families and report equivalence classes, rather than claiming that all models share one structure.

[Project page](https://tianafterlight.github.io/symbolic-convergence/) · [Cross-comparison explorer](https://tianafterlight.github.io/symbolic-convergence/explorer.html) · [Draft protocol](protocol/PREREGISTRATION.md) · [Pilot plan](configs/pilot.json) · [Contribute](CONTRIBUTING.md)

## Current status

This is a research scaffold, with a tested finite-state reference harness. **No neural models have been trained or analyzed here, and there are no neural convergence results.** The protocol is a draft, not a completed preregistration. Training, neural extraction, and causal intervention adapters remain to be implemented.

| Available now | Planned research |
| --- | --- |
| Three exact task-oracle DFAs | Independently trained 100–300M parameter models |
| Reachability, DFA minimization, canonical labeling | Hidden-state abstraction extraction |
| Exact equivalence and shortest counterexamples | Cross-model component alignment and causal tests |
| Reference artifacts, CLI, unit tests, CI | Behavior-matched controls and statistical analysis |
| Public protocol and project website | Pretrained 50M–2B model zoo |

## The central distinction

Correct models of the same regular language have the same minimal DFA up to renaming. Recovering that DFA validates a behavioral abstraction; it does **not** establish shared internal computation. The research question is whether internal realizations and intervention effects also align, after accounting for task behavior and extraction bias.

We keep five forms of evidence separate:

- **Behavior:** fidelity to the model's actual responses, including errors, on untouched probes.
- **Structure:** canonical finite-state equivalence, or explicitly approximate graph comparisons.
- **Causality:** an abstraction predicts interventions within a model and transfers under a fixed cross-model mapping.
- **Compression:** description length under the same declared code; exact minimality only where justified.
- **Representation:** held-out alignment measures such as CKA, SVCCA, or a fitted linear mapping.

## Run the reference harness

Python 3.10+; the reference harness has no third-party dependencies. From a fresh clone:

```sh
git clone https://github.com/tianafterlight/symbolic-convergence.git
cd symbolic-convergence
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -e .
python3 -m symbolic_convergence demo --output work/reference-demo
python3 -m symbolic_convergence plan --config configs/pilot.json --output work/pilot-plan.json
python3 -m unittest discover -s tests -v
```

Without installation, prefix each Python command with `PYTHONPATH=src`.

The demo compares each known task machine with a renamed copy, a redundant state realization, and an acceptance-flipped negative control. It writes machine JSON and an exact comparison report. These are **oracle sanity checks**, not extracted neural circuits. A counterexample is a token list; `[]` means the empty input and `null` means no counterexample exists.

Compare two complete DFA files:

```sh
python3 -m symbolic_convergence compare \
  examples/reference/parity.json \
  examples/reference/parity_relabelled.json
```

The command prints exact behavioral equivalence, the minimized state counts, and a shortest distinguishing input if one exists. The algorithm explores a finite product automaton; it is not a claim about unbounded equivalence of neural networks. See [the JSON format and adapter boundary](protocol/ARTIFACTS.md).

## Initial pilot

The proposed research pilot has **27 task-specific training runs**: 3 tasks × 3 architecture configurations × 3 independent seeds. Each configuration targets roughly 128M parameters, within the 100–300M pilot band; actual counts and compute must be recorded before launch.

| Dimension | Draft choice |
| --- | --- |
| Tasks | Binary parity, count of ones modulo 3, substring `01` recognition |
| Architectures | Causal transformer with learned positions; causal transformer with RoPE; selective state-space model |
| Seeds | 11, 22, 33 |
| Data | Matched task data, binary character tokens, independent recorded data-order seeds |
| Scope | Three architecture configurations across two broad families; task-specific models |
| Primary evidence | Held-out abstraction fidelity and intervention prediction/transfer |

These simple tasks make ground truth available. They do not span compositional reasoning or open-ended language. H3, data/tokenizer variation, a broader architecture zoo, and richer symbolic classes are later stages. A cheap harness smoke test precedes any large training run.

The pilot config and `plan` command enumerate intended jobs; **they do not start training**. First implement and validate a tiny end-to-end model adapter, estimate compute, and freeze the protocol. The current reference harness does not measure neural causal faithfulness or representation alignment.

## Research sequence

1. Review the [draft protocol](protocol/PREREGISTRATION.md), define interventions, select extraction methods, and freeze numerical rules in an immutable registration before confirmatory analysis.
2. Implement one tiny model, activation capture, and extraction adapter; validate against behavioral errors and oracle controls.
3. Launch the controlled pilot only after a compute estimate and reproducible training recipe exist.
4. Test model-specific state realization and causal transfer against behavior-matched and extraction-bias controls.
5. Expand to pretrained open-weight models, richer tasks, and independent extraction methods if the pilot supports it.

Candidate pretrained families include Pythia, GPT-2, Llama 3.2 1B, Qwen2.5 0.5B/1.5B, SmolLM2, and TinyLlama. Exact checkpoint revisions, licenses, access requirements, and compatibility must be checked before inclusion. Weights are not bundled.

## Contribute

Start with [the roadmap](ROADMAP.md) and [contribution guide](CONTRIBUTING.md). Experiment reports must state what ran, include artifact provenance, and distinguish measured results from proposals. Negative findings and extraction-method disagreements are first-class outcomes.

Code, documentation, and the site are provided under the [MIT license](LICENSE). Any future model weights or datasets retain their own licenses.
