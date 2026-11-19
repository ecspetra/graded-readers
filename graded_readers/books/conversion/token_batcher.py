"""Grouping paragraphs into requests of a bounded size."""

from __future__ import annotations

from functools import cache
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from collections.abc import Callable
    from collections.abc import Iterable

# Tokenizer of the gpt-4o family (and newer OpenAI models)
ENCODING = "o200k_base"


@cache
def _encoding():
    import tiktoken  # noqa: PLC0415 - loads the BPE ranks, only the worker needs it

    return tiktoken.get_encoding(ENCODING)


def count_tokens(text: str) -> int:
    return len(_encoding().encode(text, disallowed_special=()))


def batch_by_tokens[T](
    units: Iterable[T],
    text_of: Callable[[T], str],
    max_tokens: int,
    count: Callable[[str], int] = count_tokens,
) -> list[list[T]]:
    """Split units into consecutive batches of about max_tokens of text each.

    A batch is closed as soon as it reaches max_tokens, so it may overshoot by
    one unit; a single unit larger than the limit forms a batch on its own.
    """
    batches: list[list[T]] = []
    current: list[T] = []
    tokens = 0
    for unit in units:
        current.append(unit)
        tokens += count(text_of(unit))
        if tokens >= max_tokens:
            batches.append(current)
            current = []
            tokens = 0
    if current:
        batches.append(current)
    return batches
