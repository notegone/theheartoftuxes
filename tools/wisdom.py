"""Rubric-based insight/wisdom scoring for TheHeartOfTuxes comments.

Deterministic and transparent: score_text() applies weighted regex signal
families with boilerplate and length handling. Output is 0-100.
Not a claim of objective wisdom; a reproducible reading aid.
"""

import math
import re

_BOILERPLATE = re.compile(
    r"""^[^a-z0-9]*
    (?:
        (?:thank(?:s| you)?|ty|thx)(?:\b.{0,40})?
        | (?:good|best|all the best|much success)?\s*(?:luck|wishes)(?:\b.{0,30})?
        | cheers?|great!?|nice!?|wow!?|cool!?|awesome!?|agreed?|indeed!?
        | likewise|same here|gotcha|okay!?|ok!?|k!?|yes!?|no!?|right!?
        | sorry!?|welcome|no worries.*|not a problem.*|my pleasure.*
        | happy.*(help|you).*(too)?\b.*
        | best wishes (?:along|for|on).{0,40}
        | sadhu[\s!]*
    ) [^a-z0-9]*$""",
    re.VERBOSE | re.IGNORECASE,
)

# smileys / emoticon-only
_NO_CONTENT = re.compile(r"^[\W\d_]*[\:\;\=\(][\W\d_\:\;\=\)\(\-]*$")

_SIGNALS = [
    # (name, regex, weight per match, cap on counted matches)
    ("analogy", r"\b(?:like a|like the|like water|as if|as when|just as|imagine|similar to|the way (?:the|a|you)|think of it)", 2.2, 3),
    ("distinction", r"\b(?:not (?:the same|enough|the way|what|i'?m saying)|there(?:'?s| is) a (?:big |real )?difference|distinction|distinguish\w*|conflat\w+|misconception|misunderstand\w*|means? (?:not|something else)|rather than|the difference\b|, not |; not |that (?:is|'s) (?:a )?different)", 2.0, 3),
    ("pointer", r"\b(?:right now|this moment|in this moment|at this moment|this very moment|before (?:thought|you make)|without making|direct experience|moment by moment|pay (?:close |more )?attention|notice\b|actually (?:try|sit|do)|in practice\b)", 2.2, 3),
    ("negate_assert", r"\bnot\b[^.;:\n]{2,50}?(?:;|,| but |\?instead\b| rather\b)", 2.5, 3),
    ("canon", r"\b(?:d[oō]gen|nā[gg]ārjuna|shāntideva|vajracchedikā?|diamond sutra|heart sutra|lotus sutra|laṅkā|koan|zazen|śikantaza|shikantaza|rinpoche|roshi|daishi|sojun|shunryu|thich|chögyam|ajahn|mahasi|goenka|buddha[- ]nature|original mind|true nature|emptiness|śūnyatā|sunyata|dukkha|nirvā?a|satori|kenshō|kensho|awaken\w+|enlighten\w+|the tao|wu wei|dharma|precepts?|sutra|paramitā|sangha|guru|lama|bodhisattva)", 1.5, 4),
    ("reframe_q", r"[?]", 1.2, 4),
    ("imperative", r"(?:^|[.;:\n]\s)(?:do\b|don'?t|let go|put (?:it |all )?down|stop\b|sit\b|look\b|listen\b|try\b|practice\b|keep\b|be\b|just\b|come back|return to|start\b|rest\b)", 1.0, 4),
]

_ADMIN_PENALTY = re.compile(
    r"\b(?:see (?:a|your) (?:doctor|therapist)|consult (?:a|an|your)|report back|check (?:the |r/)?(?:rules|faqs?)|deleted|spam|upvote|downvote|karma|mods?\b|reddit (?:rules|etiquette)|format|paragraphs? (?:please|would)|markdown|hyperlink|title|flair)\b",
    re.IGNORECASE,
)

_HOSTILITY = re.compile(r"\b(?:vomit|stupid|idiot\w*|moron\w*|loser|pathetic|dumbass|shithead|clown|garbage|bullshit)\b", re.IGNORECASE)


def score_text(text: str) -> int:
    """Score one comment 0-100 for insight/teaching density."""
    if not text or not text.strip():
        return 0
    stripped = text.strip()
    if _NO_CONTENT.match(stripped):
        return 0
    if _BOILERPLATE.match(stripped):
        return 1

    lowered = stripped.lower()

    raw = 0.0
    for name, pattern, weight, cap in _SIGNALS:
        n = len(re.findall(pattern, lowered))
        raw += weight * min(n, cap)
        # normalize heavier toward density for very long posts
    chars = len(stripped)

    # reframe_q: scale by question count only if the text actually asks
    # (regex above counts ? chars; long quotes inflate it, damp long docs)
    # length shaping: ideal teaching span ~100..900 chars, gentle decay after
    if chars < 100:
        length_factor = 0.55 + 0.45 * (chars / 100)  # brief, but not free
    elif chars <= 900:
        length_factor = 1.0
    else:
        length_factor = max(0.6, 1.0 - (chars - 900) / 6000)  # long rants: max 40% damp
    raw *= length_factor

    admin_hits = len(_ADMIN_PENALTY.findall(lowered))
    raw -= 1.8 * admin_hits
    hostility_hits = len(_HOSTILITY.findall(lowered))
    raw -= 0.8 * min(hostility_hits, 3)

    if raw <= 0:
        return 0

    # soft saturation: ~raw 2.2 -> 30, ~4.4 -> 50, ~6.6 -> 65, ~13 -> 87
    wisdom = 100 * (1 - math.exp(-raw / 8.5))
    return int(round(wisdom))


if __name__ == "__main__":
    import csv, sys, random
    csv.field_size_limit(10**9)
    rows = list(csv.DictReader(open("heartoftuxes.csv")))
    scored = [(score_text(r["post"]), r["post"]) for r in rows if r["post"]]
    scored.sort(key=lambda x: -x[0])
    print("=== TOP ===")
    for s, t in scored[:10]:
        print(s, "|", t[:110].replace("\n", " "), "\n")
    print("=== BOTTOM non-boilerplate sample ===")
    random.seed(3)
    low = [x for x in scored if x[0] <= 3][:]
    for s, t in random.sample(low, 6):
        print(s, "|", t[:110].replace("\n", " "), "\n")
    import statistics
    dist = [s for s, _ in scored]
    print("mean", round(statistics.mean(dist), 1), "| >=70:", sum(1 for d in dist if d >= 70), "| >=40:", sum(1 for d in dist if d >= 40), "| ==0:", sum(1 for d in dist if d == 0))
