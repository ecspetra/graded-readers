"""The text of the About page, for both the crawlers and the React page."""

from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum


class SectionLayout(StrEnum):
    STEPS = "steps"
    CARDS = "cards"
    LIST = "list"


class PointIcon(StrEnum):
    """Names the frontend has an icon for (components/About/AboutCards.tsx)."""

    BOOK = "book"
    LANGUAGE = "language"
    MAGIC = "magic"
    READER = "reader"
    DOWNLOAD = "download"


@dataclass(frozen=True)
class AboutPoint:
    title: str
    text: str
    icon: PointIcon | None = None


@dataclass(frozen=True)
class AboutSection:
    title: str
    layout: SectionLayout
    points: tuple[AboutPoint, ...]
    intro: str = ""


ABOUT_INTRO = (
    "Read real books in the language you are learning, adapted to your level. "
    "Follow the story instead of stopping at every sentence."
)

ABOUT_SECTIONS = (
    AboutSection(
        "How it works",
        SectionLayout.STEPS,
        (
            AboutPoint(
                "Choose a book",
                "Pick one from the public library, or upload a public domain EPUB of your own.",
            ),
            AboutPoint(
                "Choose a language and a level",
                "Levels follow the CEFR scale: A1 and A2 for beginners, B1 and B2 for independent "
                "readers, C1 and C2 for advanced ones. Not sure? Start with the easier one.",
            ),
            AboutPoint(
                "Start reading",
                "Read in your browser, or download the book and take it to your e-reader.",
            ),
        ),
    ),
    AboutSection(
        "A conversion made for books",
        SectionLayout.CARDS,
        (
            AboutPoint(
                "Tailored to whole books",
                "Our AI conversion is built specifically for books. It goes through the text "
                "paragraph by paragraph and rewrites it for your level, rather than summarizing "
                "the story.",
                PointIcon.MAGIC,
            ),
            AboutPoint(
                "Still the same book",
                "Chapters, images, formatting and the table of contents stay where they were in "
                "the original.",
                PointIcon.BOOK,
            ),
            AboutPoint(
                "Seven languages",
                "Get a version in English, Spanish, French, German, Italian, Russian or "
                "Portuguese, even if the original is in another of these languages.",
                PointIcon.LANGUAGE,
            ),
        ),
    ),
    AboutSection(
        "Read wherever you like",
        SectionLayout.CARDS,
        (
            AboutPoint(
                "On the website",
                "Tap a word to save it to your vocabulary together with its sentence, set a "
                "comfortable font size, and continue from the page where you stopped. You can "
                "export your vocabulary as a spreadsheet file.",
                PointIcon.READER,
            ),
            AboutPoint(
                "On your e-reader",
                "Download a converted book as a regular EPUB file and open it on any e-reader, "
                "phone or tablet app that supports the format.",
                PointIcon.DOWNLOAD,
            ),
        ),
    ),
    AboutSection(
        "What to keep in mind",
        SectionLayout.LIST,
        (
            AboutPoint(
                "AI makes mistakes",
                "A converted text can contain errors, awkward phrases or changes of meaning, and "
                "it loses some of the original style. Do not rely on it as an exact or "
                "scholarly edition.",
            ),
            AboutPoint(
                "Levels are estimates",
                "The level of an original is detected automatically, and the level of a converted "
                "text is approximate. Neither is an official CEFR assessment.",
            ),
            AboutPoint(
                "There are limits",
                "Uploads must be EPUB files of up to 10 MB, and each account has a limited number "
                "of free conversions.",
            ),
        ),
    ),
    AboutSection(
        "Copyright and legal notes",
        SectionLayout.LIST,
        (
            AboutPoint(
                "The public library",
                "The original books in the public library are believed to be in the public domain "
                "in Canada, the United States and the European Union. We cannot guarantee this for "
                "every book, and copyright terms differ between countries. If you are somewhere "
                "else, check your local law before you read or download a book.",
            ),
            AboutPoint(
                "What you can upload",
                "We only support books that are in the public domain or otherwise not protected "
                "by copyright. Please do not upload anything else, including books you bought, "
                "unless they meet this condition, and do not remove copy protection from a file "
                "to upload it.",
            ),
            AboutPoint(
                "Your responsibility",
                "By uploading a book you confirm that you are allowed to use and adapt it. You "
                "are responsible for the files you upload and for how you use the converted "
                "versions. We may remove a book that appears to break these rules.",
            ),
            AboutPoint(
                "No warranty",
                "The site and its texts are provided as they are, for language learning, without "
                "warranties of any kind. Nothing on this page is legal advice.",
            ),
            AboutPoint(
                "No affiliation",
                "Graded Readers is not affiliated with or endorsed by the authors, their estates "
                "or the publishers of the books.",
            ),
        ),
        intro="Please read this part before you upload or download a book.",
    ),
    AboutSection(
        "Your books and your data",
        SectionLayout.LIST,
        (
            AboutPoint(
                "Uploads stay out of the library",
                "Books you upload are not added to the public library.",
            ),
            AboutPoint(
                "How books are processed",
                "To convert a book, its text is processed by an external AI service. Do not upload "
                "files with personal or confidential information.",
            ),
            AboutPoint(
                "Deleting your data",
                "You can delete a book you uploaded at any time. Deleting your account also "
                "deletes your books and your vocabulary.",
            ),
        ),
    ),
)
