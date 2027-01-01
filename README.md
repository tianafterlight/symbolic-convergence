<div align="center">

# Symbolic Convergence

**Do independently trained small language models develop equivalent symbolic abstractions?**

An open research project studying behavioral, representational, and causal convergence under fixed extraction procedures. We sample model families and report equivalence classes rather than assuming all models share one structure.

[![Reference checks](https://github.com/tianafterlight/symbolic-convergence/actions/workflows/checks.yml/badge.svg)](https://github.com/tianafterlight/symbolic-convergence/actions/workflows/checks.yml)
[![Python 3.10+](https://img.shields.io/badge/python-3.10%2B-172d31.svg)](pyproject.toml)
[![License: MIT](https://img.shields.io/badge/license-MIT-516c32.svg)](LICENSE)
[![Status: Draft Protocol](https://img.shields.io/badge/status-draft%20protocol%20%C2%B7%200%20neural%20runs-586a6a.svg)](protocol/PREREGISTRATION.md)

[Project Page](https://tianafterlight.github.io/symbolic-convergence/) ·
[12 × 12 Cross-Comparison Explorer](https://tianafterlight.github.io/symbolic-convergence/explorer.html) ·
[Draft Protocol](protocol/PREREGISTRATION.md) ·
[Pilot Plan](configs/pilot.json) ·
[Roadmap](ROADMAP.md) ·
[Contribute](CONTRIBUTING.md)

</div>

---

> [!NOTE]
> **Current status — reference harness only.**
> This repository is a research scaffold with a tested finite-state reference harness and an interactive web explorer. **No neural models have been trained or analyzed here, and there are no neural convergence results.** The protocol is a draft, not a completed preregistration; training, neural extraction, and causal intervention adapters remain to be implemented.

## At a glance

| Available now | Planned research |
| --- | --- |
| Three exact task-oracle DFAs (`parity`, `mod3`, `contains_01`) | Independently trained 100–300M parameter models |
| Reachability, DFA minimization, and canonical labeling | Hidden-state abstraction extraction & distillation baselines |
| Exact behavioral equivalence & shortest counterexamples | Cross-model component alignment and causal patching tests |
| Interactive [12 × 12 cross-comparison explorer](https://tianafterlight.github.io/symbolic-convergence/explorer.html) | Behavior-matched controls and hierarchy-aware statistics |
| Reference artifacts, stdlib CLI, unit tests, and CI | Pretrained open-weight model zoo (50M–2B parameters) |

## The central distinction

Correct models of the same regular language share the same minimal DFA up to state renaming. Recovering that DFA validates a **behavioral** abstraction; it does **not** establish shared internal computation. The research question is whether internal realizations and intervention effects also align once task behavior and extraction bias are accounted for.

```mermaid
flowchart LR
    M["Source Model or Oracle"] --> B["Behavior: held-out fidelity and errors"]
    M --> S["Structure and Compression: canonical DFA / MDL"]
    M --> R["Representation: CKA, SVCCA, linear maps"]
    M --> C["Causality: within-model and transferred interventions"]

    B -. "Necessary, not sufficient" .-> C
    S -. "Exact finite-state harness (now)" .-> E["Equivalence Classes and Controls"]
    R -. "Planned neural adapter" .-> E
    C -. "Primary convergence test (planned)" .-> E
```

We keep five forms of evidence strictly separate:

| Evidence | What it measures | Notes & boundaries |
| --- | --- | --- |
| **Behavior** | Fidelity to the model's actual responses, including systematic errors, on untouched probes | Distinct from oracle task accuracy |
| **Structure** | Canonical finite-state equivalence, or explicitly approximate graph comparisons | Identical minimal DFAs reflect shared I/O behavior only |
| **Causality** | Whether an abstraction predicts within-model interventions and transfers under a fixed cross-model map | Primary test of shared internal mechanisms |
| **Compression** | Description length under a single declared code | Exact minimality claimed only where justified |
| **Representation** | Held-out alignment measures such as CKA, SVCCA, or fitted linear mappings | Supports comparison; does not prove symbolic equivalence |

## Quickstart

Requires **Python 3.10+**. The reference harness uses only the Python standard library (zero third-party dependencies).

### 1. Install and run the reference checks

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

> Without installing the package, prefix each Python command with `PYTHONPATH=src`. After installing, the `symbolic-convergence` console script is also available directly.

The `demo` command compares each task oracle against a renamed copy (`_relabelled`), a 2× state-doubled realization (`_redundant`), and an acceptance-flipped negative control (`_negative`). These are **oracle sanity checks**, not extracted neural circuits. A counterexample is a token list: `[]` is the empty input and `null` means no counterexample exists.

### 2. Compare any two complete DFA files

```sh
symbolic-convergence compare \
  examples/reference/parity.json \
  examples/reference/mod3.json
```

<details>
<summary>Example output (<code>parity.json</code> vs <code>mod3.json</code>)</summary>

```json
{
  "canonical_equal": false,
  "equivalent": false,
  "left_minimal_states": 2,
  "right_minimal_states": 3,
  "scope": "exact_finite_machine_behavior_only",
  "shortest_counterexample": [
    "1",
    "1"
  ]
}
```

</details>

The algorithm explores a finite product automaton over a shared alphabet; it is not a claim about unbounded equivalence of neural networks. You can also explore all 12 × 12 pairwise comparisons visually in the [Cross-Comparison Explorer](https://tianafterlight.github.io/symbolic-convergence/explorer.html), or read [the JSON format and adapter boundary](protocol/ARTIFACTS.md).

## Repository layout

| Path | Purpose |
| --- | --- |
| [`src/symbolic_convergence/`](src/symbolic_convergence/) | Stdlib finite-state engine (`automata.py`), oracle controls (`reference.py`), and CLI (`__main__.py`) |
| [`examples/reference/`](examples/reference/) | Committed reference DFAs and exact oracle sanity-check `report.json` |
| [`configs/pilot.json`](configs/pilot.json) | Draft 27-run pilot manifest (planning schema only; unresolved fields marked `null`) |
| [`protocol/`](protocol/) | [Draft preregistration](protocol/PREREGISTRATION.md) and [artifact/adapter contracts](protocol/ARTIFACTS.md) |
| [`docs/`](docs/) | Static project website and [12 × 12 interactive cross-comparison explorer](https://tianafterlight.github.io/symbolic-convergence/explorer.html) |
| [`tests/`](tests/) | Unit tests covering DFA semantics, minimization, validation, CLI, and artifact sync |

## Initial pilot design (draft)

The proposed controlled pilot consists of **27 task-specific training runs** (`3 tasks × 3 architecture configurations × 3 seeds`), each targeting ~128M parameters within a 100–300M band.

| Dimension | Draft choice |
| --- | --- |
| **Tasks** | Binary parity, ones-count modulo 3, substring `01` recognition |
| **Architectures** | Causal transformer (learned positions), causal transformer (RoPE), selective state-space model |
| **Seeds** | `11`, `22`, `33` |
| **Data** | Matched task data, binary character tokens, independent recorded data-order seeds |
| **Scope** | Three architecture configurations across two broad families; task-specific models |
| **Primary evidence** | Held-out abstraction fidelity and intervention prediction/transfer |

> [!IMPORTANT]
> `configs/pilot.json` and the `plan` command only enumerate intended jobs — **they do not start training**. Before launching confirmatory runs, a tiny end-to-end model adapter must be implemented and validated, compute must be estimated, and all unresolved fields in the draft protocol must be frozen.

These regular tasks supply exact ground truth, not coverage of compositional reasoning or open-ended language. H3, data/tokenizer variation, a broader architecture zoo, and richer symbolic classes are later stages.

## Research sequence

1. **Freeze the protocol:** review [protocol/PREREGISTRATION.md](protocol/PREREGISTRATION.md), define interventions and extraction methods, and lock numerical rules in an immutable registration before confirmatory analysis.
2. **Validate a tiny adapter:** implement one small model, activation capture, and extraction adapter; verify against systematic model errors and oracle controls.
3. **Run the controlled pilot:** launch only after a compute estimate and reproducible training recipe exist.
4. **Test causal convergence:** evaluate model-specific state realizations and cross-model transfer against behavior-matched and extraction-bias controls.
5. **Expand scope:** extend to pretrained open-weight models, richer symbolic tasks, and independent internal extraction methods if pilot findings warrant it.

<details>
<summary>Candidate pretrained model families (later stage — weights not bundled)</summary>

Pythia, GPT-2, Llama 3.2 1B, Qwen2.5 0.5B/1.5B, SmolLM2, and TinyLlama. Exact checkpoint revisions, licenses, access requirements, and compatibility must be recorded before inclusion.

</details>

## Contribute

Start with the [roadmap](ROADMAP.md) and [contribution guide](CONTRIBUTING.md), or open a [method/protocol proposal](https://github.com/tianafterlight/symbolic-convergence/issues/new?template=method_proposal.md) or [experiment report](https://github.com/tianafterlight/symbolic-convergence/issues/new?template=experiment_report.md). Experiment reports must document provenance and clearly distinguish proposed, oracle, simulated, and measured neural results. Negative findings and extraction-method disagreements are first-class outcomes.

## License

Code, documentation, and the website are released under the [MIT License](LICENSE). Any future model weights or datasets retain their own licenses.
