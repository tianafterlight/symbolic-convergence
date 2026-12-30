"""Reference demo, finite-machine comparison, and pilot planning CLI."""
import argparse
import itertools
import json
from pathlib import Path
from .automata import DFA, compare
from .reference import tasks, relabel, redundant, negative_control


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def demo(output):
    report = {"schema_version": 1, "kind": "oracle_sanity_check",
              "neural_models_evaluated": 0,
              "claim": "Exact finite-machine pipeline checks only; no neural convergence evidence.",
              "tasks": {}}
    for name, machine in tasks().items():
        write_json(output / (name + ".json"), machine.to_dict())
        comparisons = {}
        for control, variant in (("relabelled", relabel(machine)),
                                 ("redundant", redundant(machine)),
                                 ("negative", negative_control(machine))):
            write_json(output / (name + "_" + control + ".json"), variant.to_dict())
            comparisons[control] = compare(machine, variant)
        report["tasks"][name] = comparisons
    write_json(output / "report.json", report)
    return report


def make_plan(config):
    if not isinstance(config, dict):
        raise ValueError("Pilot config must be a JSON object")
    tasks_list = config["tasks"]
    architectures = config["architectures"]
    seeds = config["training_seeds"]
    if (not isinstance(tasks_list, list) or not isinstance(architectures, list)
            or not isinstance(seeds, list)):
        raise ValueError("Config fields tasks, architectures, and training_seeds must be lists")
    runs = []
    for task, architecture, seed in itertools.product(tasks_list, architectures, seeds):
        if not isinstance(architecture, dict):
            raise ValueError("Each architecture entry must be a JSON object")
        if isinstance(seed, bool) or not isinstance(seed, int):
            raise ValueError("Each training seed must be an integer")
        runs.append({"run_id": "%s--%s--seed%d" % (task, architecture["id"], seed),
                     "task": task, "architecture": architecture["id"],
                     "family": architecture["family"], "training_seed": seed,
                     "target_parameters": config["target_parameters"],
                     "actual_parameters": None, "status": "planned_not_started"})
    return {"schema_version": 1, "kind": "planning_only", "training_started": False,
            "config_status": config["status"], "run_count": len(runs), "runs": runs}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    demo_cmd = commands.add_parser("demo", help="Run known-DFA sanity checks")
    demo_cmd.add_argument("--output", type=Path, default=Path("work/reference-demo"))
    compare_cmd = commands.add_parser("compare", help="Compare two complete DFA JSON files")
    compare_cmd.add_argument("left", type=Path)
    compare_cmd.add_argument("right", type=Path)
    plan_cmd = commands.add_parser("plan", help="Enumerate planned jobs; does not train")
    plan_cmd.add_argument("--config", type=Path, default=Path("configs/pilot.json"))
    plan_cmd.add_argument("--output", type=Path, default=Path("work/pilot-plan.json"))
    args = parser.parse_args(argv)
    try:
        if args.command == "demo":
            result = demo(args.output)
        elif args.command == "compare":
            left = DFA.from_dict(json.loads(args.left.read_text(encoding="utf-8")))
            right = DFA.from_dict(json.loads(args.right.read_text(encoding="utf-8")))
            result = compare(left, right)
        else:
            result = make_plan(json.loads(args.config.read_text(encoding="utf-8")))
            write_json(args.output, result)
            result = {k: v for k, v in result.items() if k != "runs"}
        print(json.dumps(result, indent=2, sort_keys=True))
    except (ValueError, KeyError, TypeError, OSError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
