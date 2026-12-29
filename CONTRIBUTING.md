# Contributing

Open an issue to propose a method, discuss the draft protocol, or reserve an implementation task. Small reproducible contributions are welcome, including negative results.

For code changes, describe the behavior and run:

```sh
PYTHONPATH=src python3 -m unittest discover -s tests -v
PYTHONPATH=src python3 -m symbolic_convergence demo --output work/reference-demo
```

Keep the reference harness usable with the Python standard library. Add model-training dependencies only in an optional extra or separate environment. Do not bundle model weights, secrets, private datasets, or machine-specific paths.

For experiment reports, distinguish proposed, simulated, oracle, and measured neural results. Supply code/config revisions, checkpoint provenance, seeds, split hashes, compute, extraction settings, intervention coverage, and failure cases. Explain what a result supports and what it leaves unresolved. A shared minimal DFA is a behavioral result, not a causal-convergence result.

Protocol edits are welcome while the protocol is a draft. After registration, preserve the frozen version and record amendments separately. Contributions are provided under the repository's MIT license; external assets retain their original terms.
