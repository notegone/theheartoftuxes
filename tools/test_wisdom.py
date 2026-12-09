import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from wisdom import score_text


class TestScoreText:
    def test_empty_and_noise_score_zero(self):
        assert score_text("") == 0
        assert score_text("   ") == 0
        assert score_text(":)))))∙∙∙∙∙∙") == 0

    def test_boilerplate_scores_near_zero(self):
        assert score_text("Good luck!") <= 5
        assert score_text("Thank you.") <= 5
        assert score_text("Cheers!") <= 5
        assert score_text("Best wishes along the path!") <= 5
        assert score_text("No worries, thanks!") <= 5

    def test_admin_reply_outranked_by_teaching(self):
        admin = "You should see a doctor about that. Also check the rules of this subreddit before posting."
        teaching = (
            "Letting go is not something you do; it is something you stop preventing. "
            "Like water finding its level, attention settles when you stop forcing it. "
            "Try it right now: put down the question and just sit."
        )
        assert score_text(teaching) > score_text(admin) + 20

    def test_pithy_distinction_earns_respect(self):
        s = score_text("That is concentration, not meditation. The difference matters.")
        assert s >= 30

    def test_long_rant_damped_not_destroyed(self):
        core = "Before thought arises, what is it? Notice this moment directly. "
        short = core + "Don't chase the words; rest."
        long = (core + "And so it goes on and on with many words and repetition. ") * 40
        assert score_text(long) < score_text(short + core * 2)

    def test_deterministic(self):
        t = "The mind is like water: agitated it distorts; still it reveals."
        assert score_text(t) == score_text(t)

    def test_bounded_0_100(self):
        corpus = [
            "thanks",
            "What is it? Put it down. Like a leaf on water, the tao acts without forcing; "
            "not the same as indifference; practice right now; before thought, notice; "
            "dogen said sit; let go; stop; try; be.",
        ]
        for t in corpus:
            s = score_text(t)
            assert 0 <= s <= 100