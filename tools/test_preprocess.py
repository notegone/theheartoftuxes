import csv
import io
import tempfile
import unittest
from pathlib import Path

from preprocess import parse_row, preprocess
from wisdom import score_text

HEADER = "post,author,subreddit,score,downs,ups,name,archived"


def make_row(**over):
    row = {
        "post": "some text",
        "author": "TheHeartOfTuxes",
        "subreddit": "Buddhism",
        "score": "42",
        "downs": "1",
        "ups": "43",
        "name": "t1_abc123",
        "archived": "TRUE",
    }
    row.update(over)
    return row


class ParseRowTest(unittest.TestCase):
    def test_maps_all_columns(self):
        post = parse_row(make_row())
        assert post == {
            "id": "t1_abc123",
            "url": "https://www.reddit.com/comments/t1_abc123",
            "subreddit": "Buddhism",
            "text": "some text",
            "score": 42,
            "ups": 43,
            "downs": 1,
            "archived": "TRUE",
            "wisdom": score_text("some text"),
        }

    def test_coerces_numeric_strings_to_int(self):
        post = parse_row(make_row(score="-35", ups="", downs=""))
        assert post["score"] == -35
        assert post["ups"] == 0
        assert post["downs"] == 0

    def test_archived_empty_string_preserved(self):
        post = parse_row(make_row(archived=""))
        assert post["archived"] == ""

    def test_empty_text_returns_post_with_empty_text(self):
        post = parse_row(make_row(post=""))
        assert post is not None
        assert post["text"] == ""


class PreprocessDedupeTest(unittest.TestCase):
    def _run(self, rows):
        buf = io.StringIO()
        w = csv.writer(buf)
        w.writerow(HEADER.split(","))
        for r in rows:
            w.writerow([r.get(c, "") for c in HEADER.split(",")])
        with tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False) as f:
            f.write(buf.getvalue())
            path = Path(f.name)
        try:
            return preprocess(str(path))
        finally:
            path.unlink()

    def test_dedupes_identical_ids_keeping_first(self):
        row = {"post": "x", "subreddit": "zen", "score": "1", "name": "t1_a"}
        posts = self._run([row, dict(row)])
        assert len(posts) == 1

    def test_synthesizes_stable_ids_for_id_less_rows(self):
        r1 = {"post": "hello", "subreddit": "zen", "score": "2"}
        posts = self._run([r1])
        assert posts[0]["id"].startswith("anon-")
        # same content -> same id
        again = self._run([r1])
        assert again[0]["id"] == posts[0]["id"]

    def test_dedupes_id_less_rows_by_content(self):
        r = {"post": "dup", "subreddit": "zen", "score": "1"}
        posts = self._run([r, dict(r)])
        assert len(posts) == 1

    def test_id_less_row_overlapping_id_row_content_is_dropped(self):
        with_id = {"post": "same", "subreddit": "zen", "score": "1", "name": "t1_z"}
        without = {"post": "same", "subreddit": "zen", "score": "1"}
        posts = self._run([with_id, without])
        assert len(posts) == 1
        assert posts[0]["id"] == "t1_z"


class PreprocessTest(unittest.TestCase):
    def test_returns_one_post_per_row_with_unique_ids(self):
        buf = io.StringIO()
        w = csv.writer(buf)
        w.writerow(HEADER.split(","))
        w.writerow(["a", "TheHeartOfTuxes", "Buddhism", "1", "0", "1", "t1_a", "TRUE"])
        w.writerow(["b", "TheHeartOfTuxes", "zen", "2", "0", "2", "t1_b", ""])
        w.writerow(["c", "TheHeartOfTuxes", "zen", "3", "0", "3", "t1_c", "FALSE"])
        with tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False) as f:
            f.write(buf.getvalue())
            path = Path(f.name)
        try:
            posts = preprocess(str(path))
        finally:
            path.unlink()
        assert len(posts) == 3
        assert [p["id"] for p in posts] == ["t1_a", "t1_b", "t1_c"]


if __name__ == "__main__":
    unittest.main()