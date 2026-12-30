"""Exact comparisons of complete finite DFAs, not neural mechanisms."""
from collections import deque
from dataclasses import dataclass
import json
from typing import Dict, FrozenSet, Iterable, List, Optional, Tuple


@dataclass
class DFA:
    alphabet: Tuple[str, ...]
    start: str
    accepting: FrozenSet[str]
    transitions: Dict[str, Dict[str, str]]
    name: str = "unnamed"

    def __post_init__(self):
        if not isinstance(self.name, str):
            raise ValueError("Machine name must be a string")
        if not isinstance(self.alphabet, tuple):
            raise ValueError("Alphabet must be a tuple of nonempty string symbols")
        if not self.alphabet or any(not isinstance(s, str) or not s for s in self.alphabet):
            raise ValueError("Alphabet must contain nonempty string symbols")
        if len(set(self.alphabet)) != len(self.alphabet):
            raise ValueError("Alphabet symbols must be unique")
        if not isinstance(self.transitions, dict):
            raise ValueError("Transitions must be a mapping from state to symbol transitions")
        states = set(self.transitions)
        if not states or any(not isinstance(s, str) for s in states):
            raise ValueError("States must be strings and the machine must be nonempty")
        if not isinstance(self.start, str) or not isinstance(self.accepting, frozenset):
            raise ValueError("Start must be a string and accepting must be a frozenset")
        if self.start not in states or not self.accepting <= states:
            raise ValueError("Start/accepting states must exist")
        expected_alphabet = set(self.alphabet)
        for row in self.transitions.values():
            if not isinstance(row, dict):
                raise ValueError("Each state's transitions must be a mapping")
            if set(row) != expected_alphabet:
                raise ValueError("Every state requires exactly one transition per symbol")
            if any(not isinstance(target, str) or target not in states for target in row.values()):
                raise ValueError("Transition target does not exist")

    def accepts(self, word: Iterable[str]) -> bool:
        state = self.start
        for symbol in word:
            row = self.transitions[state]
            if symbol not in row:
                raise ValueError("Input symbol outside alphabet: %r" % symbol)
            state = row[symbol]
        return state in self.accepting

    def to_dict(self):
        return {"name": self.name, "alphabet": sorted(self.alphabet),
                "start": self.start, "accepting": sorted(self.accepting),
                "transitions": {s: dict(sorted(row.items()))
                                for s, row in sorted(self.transitions.items())}}

    @classmethod
    def from_dict(cls, data):
        if not isinstance(data, dict):
            raise ValueError("DFA data must be a JSON object")
        alphabet = data["alphabet"]
        accepting = data["accepting"]
        transitions = data["transitions"]
        if not isinstance(alphabet, (list, tuple)):
            raise ValueError("Alphabet must be a list of symbols")
        if not isinstance(accepting, (list, tuple, set, frozenset)):
            raise ValueError("Accepting states must be a list of state names")
        if not isinstance(transitions, dict):
            raise ValueError("Transitions must be a JSON object")
        copied_transitions = {}
        for state, row in transitions.items():
            if not isinstance(row, dict):
                raise ValueError("Transitions for each state must be a JSON object")
            copied_transitions[state] = dict(row)
        return cls(tuple(alphabet), data["start"], frozenset(accepting),
                   copied_transitions, data.get("name", "unnamed"))


def reachable_states(machine: DFA) -> List[str]:
    order = [machine.start]
    seen = {machine.start}
    for state in order:
        for symbol in sorted(machine.alphabet):
            target = machine.transitions[state][symbol]
            if target not in seen:
                seen.add(target)
                order.append(target)
    return order


def canonicalize(machine: DFA) -> DFA:
    """BFS labels, with unreachable states removed; does not minimize."""
    order = reachable_states(machine)
    names = {state: "q%d" % i for i, state in enumerate(order)}
    return DFA(tuple(sorted(machine.alphabet)), "q0",
               frozenset(names[s] for s in order if s in machine.accepting),
               {names[s]: {a: names[machine.transitions[s][a]]
                           for a in sorted(machine.alphabet)} for s in order},
               machine.name)


def minimize(machine: DFA) -> DFA:
    """Partition refinement for finite complete DFAs; exact state minimum."""
    reachable = set(reachable_states(machine))
    blocks = [b for b in (reachable & machine.accepting,
                           reachable - machine.accepting) if b]
    symbols = sorted(machine.alphabet)
    while True:
        owner = {s: i for i, block in enumerate(blocks) for s in block}
        refined = []
        for block in blocks:
            buckets = {}
            for state in sorted(block):
                signature = tuple(owner[machine.transitions[state][a]] for a in symbols)
                buckets.setdefault(signature, set()).add(state)
            refined.extend(buckets.values())
        if len(refined) == len(blocks):
            break
        blocks = refined
    owner = {s: "b%d" % i for i, block in enumerate(blocks) for s in block}
    transitions = {}
    for block in blocks:
        representative = min(block)
        transitions[owner[representative]] = {
            a: owner[machine.transitions[representative][a]] for a in symbols}
    quotient = DFA(tuple(symbols), owner[machine.start],
                   frozenset(owner[s] for s in reachable & machine.accepting),
                   transitions, machine.name)
    return canonicalize(quotient)


def _signature_from_minimal(minimal: DFA) -> str:
    data = minimal.to_dict()
    data.pop("name")
    return json.dumps(data, sort_keys=True, separators=(",", ":"))


def canonical_signature(machine: DFA) -> str:
    return _signature_from_minimal(minimize(machine))


def shortest_counterexample(left: DFA, right: DFA) -> Optional[List[str]]:
    """Return shortest distinguishing word, including [], or None if equivalent."""
    if set(left.alphabet) != set(right.alphabet):
        raise ValueError("Exact comparison requires the same alphabet")
    start = (left.start, right.start)
    parents = {start: None}
    queue = deque([start])
    while queue:
        pair = queue.popleft()
        lstate, rstate = pair
        if (lstate in left.accepting) != (rstate in right.accepting):
            word = []
            while parents[pair] is not None:
                previous, symbol = parents[pair]
                word.append(symbol)
                pair = previous
            return list(reversed(word))
        for symbol in sorted(left.alphabet):
            target = (left.transitions[lstate][symbol], right.transitions[rstate][symbol])
            if target not in parents:
                parents[target] = (pair, symbol)
                queue.append(target)
    return None


def compare(left: DFA, right: DFA):
    witness = shortest_counterexample(left, right)
    left_min = minimize(left)
    right_min = minimize(right)
    return {"equivalent": witness is None, "shortest_counterexample": witness,
            "left_minimal_states": len(left_min.transitions),
            "right_minimal_states": len(right_min.transitions),
            "canonical_equal": _signature_from_minimal(left_min) == _signature_from_minimal(right_min),
            "scope": "exact_finite_machine_behavior_only"}
