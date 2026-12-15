"""Validate committed contribution records against the PR base (Python 3.9+)."""
import re
import subprocess
import sys
from datetime import date

PREFIX = "docs/changes/"
NOTES = "RELEASE_NOTES.md"
FIELDS = """ID Date Human GitHub Collaborators AI Roles Type ES EN Motivation Components
Decisions Tests Results Limitations Breaking SemVer Commits PR References Origin""".split()
CATEGORIES = ("Added / Añadido", "Changed / Modificado", "Fixed / Corregido",
              "Removed / Eliminado", "Security / Seguridad", "Performance / Rendimiento",
              "Documentation / Documentación", "Breaking Changes / Cambios incompatibles")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def filled(value):
    return (re.search(r"[^\W_]", value) and
            not re.search(r"(?i)\b(todo|tbd|tbc|pending|fill me|replace me|fixme|placeholder|pendiente|xxx|changeme)\b|<.*?>|{{|\[.*?\]", value))


def parse(path, content):
    rows = re.findall(r"^- (\w+): (.*)$", content, re.M)
    data = {k: v.strip() for k, v in rows}
    require(len(rows) == len(data) and set(data) == set(FIELDS), f"{path}: check field names")
    for key, value in data.items():
        require(filled(value), f"{path}: invalid {key}")
    ident = data["ID"]
    day = date.fromisoformat(data["Date"]).isoformat()
    require(re.fullmatch(day + r"-[a-z0-9]+(?:-[a-z0-9]+)*", ident)
            and path == PREFIX + ident + ".md", f"{path}: invalid ID/date")
    for key in ("Motivation", "Roles", "Components", "Decisions"):
        require(data[key].casefold() not in ("n/a", "na", "unknown", "none"), f"{path}: describe {key}")
    require(data["Human"].lower() not in ("none", "n/a", "ai", "unknown", "bot", "desconocido")
            and re.search(r"[^\W\d_]{2}", data["Human"]), f"{path}: human required")
    require(re.fullmatch(r"@[a-zA-Z0-9-]+|unknown", data["GitHub"]), f"{path}: GitHub")
    if data["AI"] != "none":
        for agent in data["AI"].split(";"):
            parts = agent.split("|")
            require(len(parts) == 5 and all(filled(v.strip()) for v in parts), f"{path}: AI")
    require(data["Type"] in CATEGORIES, f"{path}: category")
    require(data["SemVer"] in ("major", "minor", "patch", "none"), f"{path}: SemVer")
    require(data["ES"].casefold() != data["EN"].casefold(), f"{path}: translations")
    for key in ("ES", "EN", "Tests", "Results"):
        require(len(data[key].split()) >= 2, f"{path}: describe {key}")
    return data


def validate(old, current, other):
    if not other and old == current:
        return  # Only spelling or instructions in the record guide.
    require(old.keys() <= current.keys(), "Historical files removed")
    new = current.keys() - old.keys()
    require(new - {NOTES}, "Add a new contribution record")
    notes = current[NOTES]
    sections = re.split(r"^## ", notes, flags=re.M)
    require(len(sections) > 1 and sections[1].startswith("Unreleased\n"), "Missing Unreleased")
    groups = re.split(r"^### ", sections[1], flags=re.M)[1:]
    require([g.split("\n")[0] for g in groups] == list(CATEGORIES), "Check categories")
    ids = set()
    for path in sorted(current.keys() - {NOTES}):
        d = parse(path, current[path])
        ident = d["ID"]
        require(ident not in ids, "Duplicate ID")
        ids.add(ident)
        link = f"[{ident}]({path})"
        require(notes.count(link) == 1, f"{path}: expected one release link")
        if path in new:
            line = f"- {link} — {d['ES']} / {d['EN']}"
            require(line in groups[CATEGORIES.index(d["Type"])].splitlines()
                    and link not in old.get(NOTES, ""), f"{path}: add bilingual Unreleased entry")


def git(*args):
    return subprocess.check_output(["git", *args]).decode()


def snapshot(ref):
    paths = git("ls-tree", "-rz", "--name-only", ref, "--", PREFIX, NOTES).split("\0")
    return {p: git("show", f"{ref}:{p}") for p in paths
            if p and p != PREFIX + "README.md"}


def main(base):
    start = git("merge-base", base, "HEAD").strip()
    changes = git("diff", "--no-renames", "--name-only", "-z", start, "HEAD").split("\0")
    validate(snapshot(start), snapshot("HEAD"), any(p and p != PREFIX + "README.md" for p in changes))


if __name__ == "__main__":
    try:
        main(sys.argv[1])
    except (ValueError, KeyError) as error:
        sys.exit(f"Contribution policy: {error}")
