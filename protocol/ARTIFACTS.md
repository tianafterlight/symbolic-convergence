# Artifact contracts and adapter boundary

## Finite DFA JSON (implemented)

A machine has a unique nonempty alphabet, a start state, a set of accepting states, and a transition for every state/symbol pair. All states and symbols are strings. The following machine accepts an even number of ones:

```json
{
  "name": "parity",
  "alphabet": ["0", "1"],
  "start": "even",
  "accepting": ["even"],
  "transitions": {
    "even": {"0": "even", "1": "odd"},
    "odd": {"0": "odd", "1": "even"}
  }
}
```

`canonical_signature` first trims unreachable states, minimizes the complete DFA, then labels reachable quotient states by breadth-first traversal using lexicographically sorted symbols. Names are excluded. Its JSON string encodes a finite machine, not a source-model mechanism or a universally optimal program.

`shortest_counterexample` explores the product machine and returns a shortest distinguishing sequence of symbols. `null` means exact equivalence; `[]` is a real counterexample at the empty word. A different alphabet is rejected rather than implicitly extending machines.

The reference report uses `kind: oracle_sanity_check` and `neural_models_evaluated: 0`. Reports from future model adapters must have a different explicit kind and include provenance.

## Neural adapter (planned, not implemented)

A future adapter must supply:

1. Batched task-output distributions, complete tokenization/output semantics, and checkpoint provenance.
2. Activation capture at named layers/sites and an explicit correspondence to input positions.
3. Reproducible patch/ablation operations with donor/recipient IDs and validity records.
4. Extraction outputs plus discovery/development split identifiers and configuration hashes.
5. Frozen cross-model alignment artifacts and untouched evaluation/intervention records.

Exporting a DFA is only the behavioral portion of that contract. The current CLI does not accept a model checkpoint, capture activations, train networks, or perform neural interventions.

## Per-run result record (planned)

Required fields include `schema_version`, `kind`, `run_id`, `status`, `task`, model identifier/revision/hash, actual parameter count, architecture config, training/data-order/extraction seeds, dataset/tokenizer hashes, split hashes, extraction method/config, abstraction class/artifact hash, fitted alignment ID, compute, observational metrics, causal metrics with denominators/coverage, uncertainty method, and known limitations. Use `null` with a reason for unavailable metrics; do not substitute zero or simulated measurements.

Raw intervention records should preserve recipient/donor IDs, site, component, operation, predicted distribution, observed distribution, validity flag/reason, alignment mapping, and split. Pairwise reports must retain both source run IDs so analyses can account for dependence.
