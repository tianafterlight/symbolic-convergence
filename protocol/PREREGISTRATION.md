# Draft study protocol

**Status: DRAFT — not yet registered.** No neural experiments have been run. The thresholds below are proposals; they must be frozen, with extraction settings and analysis code, before confirmatory evaluation. A GitHub draft or editable branch is not an independent preregistration.

## 1. Question and claim boundaries

Among independently trained small models of comparable task competence, do fixed extraction procedures recover abstractions with aligned internal organization and transferable causal effects, up to an alignment learned without final evaluation data?

Small pretrained LLMs are approximately 50M–2B parameters. The controlled pilot targets 100–300M parameter sequence models. The exact-reference smoke test contains no neural network.

Symbolic condensation means a discrete, task-scoped abstraction whose observational and intervention predictions are evaluated against the source model. A finite DFA, Mealy machine, Boolean circuit, decision list, program, sparse feature graph, and circuit graph are distinct abstraction classes; results must name the class and scope. Minimality means exact DFA state minimization, or a clearly bounded optimization/compression claim for richer classes.

## 2. Hypotheses

- H1: Seed replicates within an architecture configuration have greater internal/causal agreement than models across architecture configurations, conditional on behavioral fidelity and task competence.
- H2: Across architecture configurations, symbolic internal organization and causal transfer exceed behavior-matched and mapping-permuted nulls on algorithmic tasks.
- H3: Convergence is stronger on compositional/algorithmic tasks than on open-ended language. **The initial three-task pilot does not test H3.**
- H0: Apparent convergence is explained by shared input/output behavior, task constraints, or extraction bias.

Identical minimal DFAs for the same regular language are expected by construction. They are a pipeline validation outcome, not evidence against H0 about internal mechanisms. An absence of extraction success is inconclusive about whether another faithful abstraction exists.

## 3. Pilot design and compute gate

The pilot is 27 task-specific training runs: 3 tasks × 3 architecture configurations × 3 seeds. Every task/configuration pair is trained separately. Architecture configurations are learned-position causal transformer, RoPE causal transformer, and selective SSM: two broad families, not three independent families. Target approximately 128M parameters, with an allowed 100–300M band. Match actual parameters and training exposure within a prespecified tolerance or include differences as limitations.

Tasks are binary parity, ones-count modulo 3, and substring `01` recognition, all with exact total finite-state recognizers. Train a task response at an explicit end-of-sequence token. Tokenization and output conventions must match across models. Unbounded Dyck recognition, sorting, and unrestricted arithmetic require richer classes and are deferred.

Before launching: implement a tiny training smoke test; measure tokens/second and peak memory; choose training tokens, optimizer, schedule, sequence-length distribution, stopping/checkpoint rule, and compute ceiling; record actual parameter counts; freeze every architecture recipe. These settings are intentionally unresolved and block confirmatory launch. The manifest is a planning artifact, not an executable training recipe.

## 4. Data separation

Use distinct train, extraction, alignment, development, and final evaluation partitions. Record generators, seeds, exact input hashes, class balance, and split sizes. Deduplicate complete input strings across roles, including the empty input; report when finite short-string support limits separation. Length proposals: training/extraction/alignment/development at lengths 0–32, IID evaluation from held-out inputs at 0–32, extrapolation evaluation at 33–128. These length boundaries are draft values, not a complete sampling specification.

Selection and tuning use development data only. Final evaluation includes IID, extrapolation, counterfactual, and intervention sets. Match model competence before comparing structure; report excluded/failed runs and never silently condition on extraction success. Fidelity is agreement with the model, distinct from accuracy against the task oracle. Preserve systematic model errors.

## 5. Extraction and alignment

Implement and freeze two independently motivated approaches before evaluation:

1. Hidden-state discrete abstraction using a specified activation site, representation normalization, clustering family, candidate state budgets, transition fitting, and held-out fidelity checks.
2. A separate output-only behavioral extraction/distillation method to quantify how much agreement follows from task behavior alone.

The second method is a behavioral baseline, not an independent causal extractor. A later robustness analysis needs a second internal extraction method (for example a sparse-feature or circuit approach). Until that exists, internal-convergence conclusions are method-specific.

Fit cross-model state/component mappings on alignment data only. Freeze the matching objective, allowed permutations or linear maps, component granularity, unmatched-component policy, extraction budget, random seeds, hyperparameter search, and stopping rules. Select without seeing final structural or causal scores. A JSON automaton file exported from hidden states does not itself certify a causal abstraction.

## 6. Three separate outcomes

**Behavioral:** model task accuracy, abstraction-to-model fidelity, calibration where relevant, and errors by split/length. Exact equivalence is only asserted for two fully specified finite machines over the same alphabet. Finite held-out agreement is not a proof of global model equivalence.

**Representational/structural:** state counts, declared-code description length, canonical DFA signatures, mapping coverage, graph similarity where meaningful, and held-out alignment. Canonical DFA equality establishes behavioral equivalence. CKA/SVCCA/linear alignment support comparisons but do not prove shared symbolic computation. Graph/MDL results require fixed node semantics, coding rules, and budgets.

**Causal:** agreement between the abstraction's predicted intervention responses and observed responses in each source model, then transfer across models under the frozen alignment. Keep within-model intervention fidelity and cross-model causal transfer separate. Do not infer necessity from a failed single-component ablation in a redundant network.

## 7. Interventions and primary gates (draft)

Use paired recipient/donor sequences with controlled task-state differences. At a prespecified position/site, patch a candidate state or component from donor into recipient; continue the recipient and predict the resulting task-output distribution. Specify alignment, patch granularity, donor selection, ablation baseline, component combinations, and intervention budgets before evaluation. Report off-manifold patches, invalid interventions, and sensitivity to the ablation baseline. Do not optimize patch sites on final outcomes.

Proposed eligibility gates: model task accuracy ≥0.95 and abstraction-to-model fidelity ≥0.99 on each designated observational split. A failure is reported, not discarded from the study denominator. These gates may be revised only before the protocol freeze.

For every prespecified intervention, compute total variation (TV) between the abstraction-predicted and observed task-output distributions. For hard labels, treat outputs as point masses and report that simplification. Proposed within-model intervention-fidelity gate: at least 90% of valid interventions have TV ≤0.10. Report valid-intervention coverage and failure reasons as well.

Primary cross-model statistic: proportion of prespecified, mapped intervention pairs whose transferred abstraction predicts the target model's intervention distribution within TV ≤0.10. Unmatched/unavailable pairs count as failures in the primary denominator; give conditional-on-coverage scores secondarily. Compare the run-level aggregated statistic against matched permutation controls, with a draft smallest effect of interest of +0.10 absolute agreement. Freeze exact contrasts, aggregation, CI rules, and sample-size justification before any confirmatory claim. Three seeds support feasibility and exploratory effect estimation, not a strong population-wide convergence conclusion.

## 8. Controls

- Exact task-oracle machines and explicit renaming/redundancy controls validate finite-state code.
- Output-only distilled automata test whether similarity follows from task behavior.
- Different internal realizations of the same task and randomized state/component mappings test the causal comparison.
- Random initialization, shuffled labels, and randomized activations test extraction bias; they are not automatically behavior-matched baselines.
- Matched-complexity graphs/machines test graph metric sensitivity. Predeclare which quantities are matched.
- Extraction budget/hyperparameter sweeps and a second internal method assess method dependence.
- Data order, tokenizer, training data, and broader architecture variations are follow-up factors unless explicitly crossed in a revised pilot.

## 9. Statistical analysis

The independently trained run is the experimental unit. Model pairs, prompts, intervention pairs, and checkpoints are dependent observations. Use hierarchy-aware resampling/permutation that retains all observations from a run; prespecify the method for comparisons sharing two runs. Report effect sizes and uncertainty before p-values. Use an omnibus primary test and a named multiplicity correction, with confirmatory contrasts frozen before final evaluation.

With only three seeds per cell, emphasize individual-run results and uncertainty. A mixed-effects model of similarity by architecture, data, seed, and task is a later analysis once those factors are sufficiently varied; the current pilot cannot identify unvaried data/tokenizer effects. Pretrained comparisons are observational and cannot isolate architecture from undocumented training data.

## 10. Freeze, provenance, and reporting

Before confirmatory evaluation, fill every unresolved field in the [pilot manifest](../configs/pilot.json), freeze code/config/checkpoint identifiers, record a dated immutable registration (for example OSF), and link it here. Keep development and confirmatory runs distinct. Amendments must retain their date and rationale.

Every result needs source checkpoint revision/hash, exact parameter count, architecture/training/data/tokenizer identifiers, all seeds, extraction method/config, compute, split hashes, intervention definitions, component mapping, denominators, and uncertainty. See [artifact contracts](ARTIFACTS.md). No single combined score may hide disagreement between behavioral, structural, representational, and causal evidence. Report negative findings, failed extraction, and method disagreements.
