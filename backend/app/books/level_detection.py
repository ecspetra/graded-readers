"""Rough CEFR level of a text: how rare its words are and how long its sentences are.

A heuristic, not a language test. Graded readers keep to the most frequent
words and to short sentences, and both grow with the level. The difficulty
score adds up:

- the share of the text's words a reader would not know with a vocabulary of the
  N most frequent word forms of the language, averaged over several N (frequency
  ranks come from the wordfreq lists, so the rule works for every supported language);
- the average sentence length.

The A1, A2 and C1 thresholds were calibrated on the same story graded to several levels.
B1 and B2 were set on 29 unabridged classics. Published Lexile measures put 20 of them at
about 840L-1170L, which is where graded readers are labelled B2 to C1, not B1 (MetaMetrics,
"CEFR & The Lexile Framework for Reading", table 2). Knowing 95% of their words also takes
9,500 or more word forms. The easiest of them score 0.19 (The Railway Children), the
hardest 0.31 (Frankenstein).
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from functools import cache

from wordfreq import tokenize
from wordfreq import top_n_list
from wordfreq import zipf_frequency

from .enums import Level

# Below this the estimate is noise
MIN_WORDS = 200

# Vocabularies (most frequent word forms) the unknown-word share is measured against
VOCABULARY_SIZES = (1_000, 2_000, 5_000, 12_000)
# How much one word of average sentence length adds to the difficulty
SENTENCE_LENGTH_WEIGHT = 1 / 200

# Highest difficulty of each level, easiest first; anything above is C2
LEVEL_THRESHOLDS = (
    (Level.A1, 0.118),
    (Level.A2, 0.17),
    (Level.B1, 0.185),
    (Level.B2, 0.22),
    (Level.C1, 0.272),
)

_LETTERS = re.compile(r"[^\W\d_]", re.UNICODE)
_WORD = re.compile(r"[^\W\d_]+", re.UNICODE)
# A sentence ends with . ! ? … (and maybe a closing quote) or with a paragraph
_SENTENCE_END = re.compile(r"[.!?…]+[\"'»”’)\]]*(?:\s+|$)|\n+")  # noqa: RUF001


@dataclass(frozen=True)
class TextMetrics:
    words: int
    # Share of unknown words for each vocabulary size, 0..1
    unknown_share: dict[int, float]
    avg_sentence_words: float

    @property
    def difficulty(self) -> float:
        lexical = sum(self.unknown_share.values()) / len(self.unknown_share)
        return lexical + self.avg_sentence_words * SENTENCE_LENGTH_WEIGHT


@cache
def _min_known_zipf(language: str, vocabulary_size: int) -> float:
    """Frequency (Zipf scale) of the rarest word form in a vocabulary of this size."""
    words = top_n_list(language, vocabulary_size)
    return zipf_frequency(words[-1], language) if words else 0


def text_metrics(text: str, language: str) -> TextMetrics:
    words = [w for w in tokenize(text, language) if _LETTERS.search(w)]
    # Names are not vocabulary: a word never written in lower case is taken for one
    lowercase_words = {w for w in _WORD.findall(text) if w.islower()}

    frequencies: dict[str, float] = {}
    zipfs = []
    for word in words:
        if word not in frequencies:
            frequencies[word] = zipf_frequency(word, language)
        # Not in the lists at all: a name or a typo rather than a word to learn
        if frequencies[word] > 0 and (word in lowercase_words or not word.isalpha()):
            zipfs.append(frequencies[word])

    unknown_share = {}
    for size in VOCABULARY_SIZES:
        threshold = _min_known_zipf(language, size)
        unknown = sum(zipf < threshold for zipf in zipfs)
        unknown_share[size] = unknown / len(zipfs) if zipfs else 0

    sentences = sum(1 for s in _SENTENCE_END.split(text) if _LETTERS.search(s))
    return TextMetrics(
        words=len(words),
        unknown_share=unknown_share,
        avg_sentence_words=len(words) / max(1, sentences),
    )


def detect_level(text: str, language: str) -> str:
    """CEFR level of the text, or "" when there is too little text to judge."""
    metrics = text_metrics(text, language)
    if metrics.words < MIN_WORDS:
        return ""
    for level, max_difficulty in LEVEL_THRESHOLDS:
        if metrics.difficulty <= max_difficulty:
            return level
    return Level.C2
