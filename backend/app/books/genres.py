"""Genre tags of a book, from the subjects in its EPUB metadata.

Subjects are free text. Library headings ("Dogs--Fiction", "Detective and mystery
stories") are the most common, plain genre names ("Adventure") come next.
"""

from __future__ import annotations

import re
from collections.abc import Iterable

from slugify import slugify

from .enums import Tag

_FICTION = re.compile(r"\b(?:fiction|stories|tales|novels?|bildungsromans?|fantasy)\b")

# Checked for every book, in the order the tags are shown
_GENRES = tuple(
    (re.compile(rf"\b(?:{pattern})\b"), tag)
    for pattern, tag in (
        (r"detective|private investigators", Tag.DETECTIVE),
        (r"mystery", Tag.MYSTERY),
        (r"crime", Tag.CRIME),
        (r"thrillers?|suspense", Tag.THRILLER),
        (r"spy stories|spies", Tag.SPY),
        (r"horror|vampires", Tag.HORROR),
        (r"gothic", Tag.GOTHIC),
        (r"ghosts?", Tag.GHOST_STORY),
        (r"science fiction", Tag.SCIENCE_FICTION),
        (r"dystopias?|dystopian", Tag.DYSTOPIA),
        (r"fantasy|fairies|imaginary place", Tag.FANTASY),
        (r"fairy tales?", Tag.FAIRY_TALE),
        (r"adventure|pirates", Tag.ADVENTURE),
        (r"love stories|romance fiction|courtship", Tag.ROMANCE),
        (r"historical fiction", Tag.HISTORICAL_FICTION),
        (r"war stories|war fiction", Tag.WAR),
        (r"western stories|westerns", Tag.WESTERN),
        (r"humorous|humor", Tag.HUMOR),
        (r"satire", Tag.SATIRE),
        (r"psychological fiction", Tag.PSYCHOLOGICAL),
        (r"bildungsromans?|coming of age", Tag.COMING_OF_AGE),
        (r"domestic fiction|family life|families|brothers and sisters", Tag.FAMILY),
        (r"friendship", Tag.FRIENDSHIP),
        (r"sea stories|seafaring life", Tag.SEA),
        # Not "dogs": a dog in the plot does not make it a story about animals
        (r"animals?|horses|wolfdogs|sled dogs|nature stories", Tag.ANIMAL_STORY),
        (r"short stories", Tag.SHORT_STORIES),
        (r"poetry|poems", Tag.POETRY),
        (r"fables", Tag.FABLE),
        (r"juvenile|children's", Tag.CHILDREN),
    )
)

# Only for non-fiction: "Great Britain--History--Juvenile fiction" is not a history book
_TOPICS = tuple(
    (re.compile(rf"\b(?:{pattern})\b"), tag)
    for pattern, tag in (
        (r"autobiography", Tag.AUTOBIOGRAPHY),
        (r"biography", Tag.BIOGRAPHY),
        (r"history", Tag.HISTORY),
        (r"philosophy", Tag.PHILOSOPHY),
        (r"psychology", Tag.PSYCHOLOGY),
        (r"essays", Tag.ESSAYS),
        (r"travel", Tag.TRAVEL),
    )
)


def detect_tags(subjects: Iterable[str]) -> list[str]:
    """Tags for the subjects; empty when none of them is known."""
    headings = [subject.lower().replace("’", "'") for subject in subjects]  # noqa: RUF001
    is_fiction = any(_FICTION.search(heading) for heading in headings)
    rules = _GENRES if is_fiction else _GENRES + _TOPICS

    tags = [tag for pattern, tag in rules if any(pattern.search(h) for h in headings)]
    # A subject may be the name of a tag itself: "Classic", "Coming of age"
    tags += [slug for slug in map(slugify, headings) if slug in Tag.values()]
    if is_fiction:
        tags.append(Tag.FICTION)
    return list(dict.fromkeys(str(tag) for tag in tags))
