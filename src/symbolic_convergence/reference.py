"""Known task machines and deliberately constructed pipeline controls."""
from .automata import DFA


def tasks():
    return {
        "parity": DFA(("0", "1"), "even", frozenset({"even"}), {
            "even": {"0": "even", "1": "odd"},
            "odd": {"0": "odd", "1": "even"}}, "parity"),
        "mod3": DFA(("0", "1"), "r0", frozenset({"r0"}), {
            "r%d" % i: {"0": "r%d" % i, "1": "r%d" % ((i + 1) % 3)}
            for i in range(3)}, "mod3"),
        "contains_01": DFA(("0", "1"), "start", frozenset({"found"}), {
            "start": {"0": "zero", "1": "start"},
            "zero": {"0": "zero", "1": "found"},
            "found": {"0": "found", "1": "found"}}, "contains_01")}


def relabel(machine):
    names = {state: "renamed_%d" % i
             for i, state in enumerate(reversed(sorted(machine.transitions)))}
    return DFA(tuple(reversed(machine.alphabet)), names[machine.start],
               frozenset(names[s] for s in machine.accepting),
               {names[s]: {a: names[t] for a, t in row.items()}
                for s, row in machine.transitions.items()}, machine.name + "_relabelled")


def redundant(machine):
    # Each input also toggles an irrelevant bit. Both copies are reachable for
    # these tasks because each has a starting-state self-loop (on 0 or 1).
    label = lambda s, bit: "%s__copy%d" % (s, bit)
    return DFA(machine.alphabet, label(machine.start, 0),
               frozenset(label(s, bit) for s in machine.accepting for bit in (0, 1)),
               {label(s, bit): {a: label(t, 1 - bit) for a, t in row.items()}
                for s, row in machine.transitions.items() for bit in (0, 1)},
               machine.name + "_redundant")


def negative_control(machine):
    # Flip only start-state acceptance. The empty word must distinguish it.
    return DFA(machine.alphabet, machine.start,
               frozenset(set(machine.accepting) ^ {machine.start}),
               {s: dict(row) for s, row in machine.transitions.items()},
               machine.name + "_negative")
