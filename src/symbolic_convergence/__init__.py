"""Finite-state reference tools; no neural extraction or causal claims."""
from .automata import DFA, canonical_signature, compare, minimize, shortest_counterexample

__all__ = ["DFA", "canonical_signature", "compare", "minimize", "shortest_counterexample"]
