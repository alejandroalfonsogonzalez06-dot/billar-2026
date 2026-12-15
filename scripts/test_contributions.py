import unittest

from contributions import CATEGORIES, NOTES, PREFIX, FIELDS, validate


class PolicyTests(unittest.TestCase):
    def setUp(self):
        ident = "2026-01-01-example"
        self.path = PREFIX + ident + ".md"
        data = dict.fromkeys(FIELDS, "example text")
        data.update(ID=ident, Date="2026-01-01", Human="Example", GitHub="unknown",
                    AI="none", Type=CATEGORIES[0], SemVer="minor", ES="Nueva función",
                    EN="New feature")
        self.record = "".join(f"- {k}: {v}\n" for k, v in data.items())
        self.notes = "## Unreleased\n### " + "\n### ".join(CATEGORIES)
        self.notes = self.notes.replace(CATEGORIES[0], CATEGORIES[0] +
            f"\n- [{ident}]({self.path}) — Nueva función / New feature")
        self.tree = {self.path: self.record, NOTES: self.notes}

    def test_human_and_multiple_agents(self):
        validate({}, self.tree, True)
        agents = "tool | provider | unknown | unknown | testing"
        self.tree[self.path] = self.record.replace("AI: none", f"AI: {agents};{agents}")
        validate({}, self.tree, True)

    def test_guide_only(self):
        validate({}, {}, False)

    def test_old_record_cannot_cover_code(self):
        with self.assertRaises(ValueError):
            validate(self.tree, self.tree, True)

    def test_invalid_records(self):
        for field in ("AI: none", "SemVer: minor", "Tests: example text",
                      "Limitations: example text", "Human: Example", "EN: New feature"):
            with self.subTest(field=field), self.assertRaises(ValueError):
                validate({}, {**self.tree, self.path: self.record.replace(field, field.split(":")[0] + ": TBD")}, True)
        for record in ("", self.record.replace("AI: none", "AI: tool"),
                       self.record.replace("minor", "small"), self.record + "- ID: duplicate"):
            with self.assertRaises(ValueError):
                validate({}, {**self.tree, self.path: record}, True)

    def test_missing_or_unrelated_notes(self):
        for notes in ("", self.notes.replace("New feature", "Other"), self.notes.replace("Unreleased", "v1")):
            with self.assertRaises(ValueError):
                validate({}, {**self.tree, NOTES: notes}, True)
