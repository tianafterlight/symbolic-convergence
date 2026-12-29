import itertools
import json
from pathlib import Path
import unittest
from symbolic_convergence.automata import (
    DFA, canonical_signature, compare, minimize, reachable_states, shortest_counterexample)
from symbolic_convergence.reference import tasks, relabel, redundant, negative_control
from symbolic_convergence.__main__ import make_plan


def words(max_length):
    for length in range(max_length + 1):
        yield from itertools.product("01", repeat=length)


class AutomataTests(unittest.TestCase):
    def test_task_semantics(self):
        machines = tasks()
        for word in words(8):
            text = "".join(word)
            self.assertEqual(machines["parity"].accepts(word), text.count("1") % 2 == 0)
            self.assertEqual(machines["mod3"].accepts(word), text.count("1") % 3 == 0)
            self.assertEqual(machines["contains_01"].accepts(word), "01" in text)

    def test_relabeling_redundancy_and_minimality(self):
        for name, machine in tasks().items():
            expected = 2 if name == "parity" else 3
            for variant in (machine, relabel(machine), redundant(machine)):
                with self.subTest(task=name, variant=variant.name):
                    self.assertIsNone(shortest_counterexample(machine, variant))
                    self.assertEqual(canonical_signature(machine), canonical_signature(variant))
                    self.assertEqual(len(minimize(variant).transitions), expected)
                    for word in words(6):
                        self.assertEqual(machine.accepts(word), variant.accepts(word))
            self.assertEqual(len(reachable_states(redundant(machine))), 2 * expected)

    def test_empty_word_is_not_no_counterexample(self):
        for machine in tasks().values():
            result = compare(machine, negative_control(machine))
            self.assertFalse(result["equivalent"])
            self.assertEqual(result["shortest_counterexample"], [])
            self.assertFalse(result["canonical_equal"])

    def test_nonempty_shortest_witness(self):
        left = tasks()["parity"]
        right = tasks()["mod3"]
        witness = shortest_counterexample(left, right)
        self.assertEqual(witness, ["1", "1"])
        self.assertNotEqual(left.accepts(witness), right.accepts(witness))
        for word in words(len(witness) - 1):
            self.assertEqual(left.accepts(word), right.accepts(word))

    def test_asymmetric_witness_order(self):
        rejecting = DFA(("0", "1"), "r", frozenset(),
                        {"r": {"0": "r", "1": "r"}})
        self.assertEqual(shortest_counterexample(tasks()["contains_01"], rejecting), ["0", "1"])

    def test_unreachable_states_removed(self):
        machine = tasks()["parity"]
        data = machine.to_dict()
        data["transitions"]["unreachable"] = {"0": "unreachable", "1": "unreachable"}
        data["accepting"].append("unreachable")
        self.assertEqual(canonical_signature(machine), canonical_signature(DFA.from_dict(data)))

    def test_all_accepting_and_all_rejecting(self):
        for accepting in (frozenset(), frozenset({"a", "b"})):
            machine = DFA(("0",), "a", accepting,
                          {"a": {"0": "b"}, "b": {"0": "a"}})
            self.assertEqual(len(minimize(machine).transitions), 1)
            self.assertIsNone(shortest_counterexample(machine, minimize(machine)))

    def test_minimization_requires_multiple_refinements(self):
        machine = DFA(("0",), "a", frozenset({"d"}), {
            "a": {"0": "b"}, "b": {"0": "c"},
            "c": {"0": "d"}, "d": {"0": "d"}})
        self.assertEqual(len(minimize(machine).transitions), 4)
        self.assertEqual(canonical_signature(machine), canonical_signature(minimize(machine)))

    def test_validation(self):
        base = tasks()["parity"].to_dict()
        invalids = []
        for key, value in (("start", "missing"), ("alphabet", ["0", "0"]),
                           ("alphabet", []), ("accepting", ["missing"])):
            invalids.append(dict(base, **{key: value}))
        data = tasks()["parity"].to_dict()
        del data["transitions"]["even"]["0"]
        invalids.append(data)
        data = tasks()["parity"].to_dict()
        data["transitions"]["even"]["0"] = "missing"
        invalids.append(data)
        for data in invalids:
            with self.assertRaises(ValueError):
                DFA.from_dict(data)
        with self.assertRaises(ValueError):
            tasks()["parity"].accepts("2")
        unary = DFA(("0",), "a", frozenset(), {"a": {"0": "a"}})
        with self.assertRaises(ValueError):
            shortest_counterexample(tasks()["parity"], unary)

    def test_json_roundtrip(self):
        for machine in tasks().values():
            restored = DFA.from_dict(json.loads(json.dumps(machine.to_dict())))
            self.assertEqual(canonical_signature(machine), canonical_signature(restored))

    def test_planning_is_not_training(self):
        config = json.loads((Path(__file__).resolve().parents[1] / "configs/pilot.json").read_text())
        plan = make_plan(config)
        self.assertEqual(plan["run_count"], 27)
        self.assertFalse(plan["training_started"])
        self.assertEqual(len({run["run_id"] for run in plan["runs"]}), 27)
        self.assertTrue(all(run["actual_parameters"] is None for run in plan["runs"]))


if __name__ == "__main__":
    unittest.main()
