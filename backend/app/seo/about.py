"""The text of the About page, for both the crawlers and the React page."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class AboutSection:
    title: str
    paragraphs: tuple[str, ...]


ABOUT_INTRO = (
    "Graded Readers helps you read books in a foreign language, "
    "with the text adapted to the level you are at now."
)

ABOUT_SECTIONS = (
    AboutSection(
        "What graded readers are",
        (
            "A graded reader is a book rewritten with simpler words and grammar, so that a "
            "learner can follow the story without stopping at every sentence.",
            "The site is for anyone learning English, Spanish, French, German, Italian, Russian "
            "or Portuguese who would rather read a real story than exercises.",
        ),
    ),
    AboutSection(
        "What the levels mean",
        (
            "Levels follow the CEFR scale: A1 and A2 are for beginners, B1 and B2 for "
            "independent readers, C1 and C2 for advanced ones.",
            "If you are not sure, start with the level that feels a little too easy. "
            "You can switch to another version of the same book at any time.",
        ),
    ),
    AboutSection(
        "How it works",
        (
            "Pick a book from the public library, or upload your own EPUB and choose a language "
            "and a level. The site detects the level of the original and writes a version "
            "for the level you chose.",
            "You read in the browser, save the words you look up to your vocabulary, and the "
            "site remembers where you stopped. Browsing the library is open to everyone; "
            "reading and converting need a free account.",
        ),
    ),
    AboutSection(
        "What to keep in mind",
        (
            "The versions you request are written by AI. They can contain mistakes, and they "
            "lose some of the style and detail of the original.",
            "The level of an original text is estimated automatically, so treat it as a guide.",
            "Only EPUB files up to 10 MB can be uploaded, and each account has a limited number "
            "of free conversions.",
        ),
    ),
    AboutSection(
        "Your books and your data",
        (
            "Books you upload are not added to the public library. To write a version for your "
            "level, the site sends the text of the book to OpenAI.",
        ),
    ),
)
