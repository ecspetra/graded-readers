"""Rewriting paragraphs for a CEFR level (and translating them) with OpenAI."""

from __future__ import annotations

import hashlib
import re
from typing import TYPE_CHECKING
from typing import Protocol

from django.conf import settings
from django.core.cache import cache

if TYPE_CHECKING:
    from collections.abc import Callable

SYSTEM_PROMPT = "You are an expert language teacher simplifying text for learners."
CACHE_TIMEOUT = 24 * 60 * 60
PARAGRAPH_MARKER = re.compile(r"\[PARAGRAPH_\d+\]:")
PARAGRAPH = re.compile(
    r"\[PARAGRAPH_(\d+)\]:[ \t]*(.*?)(?=\[PARAGRAPH_\d+\]:|\Z)",
    re.DOTALL,
)


class TextAdaptationError(Exception):
    """The language model's answer can't be used."""


class TextAdapter(Protocol):
    def adapt(
        self,
        paragraphs: list[str],
        level: str,
        target_language: str | None = None,
        on_progress: Callable[[int], None] | None = None,
    ) -> list[str]:
        """Return the paragraphs rewritten for the level, in the same order.

        target_language: translate into this language code too (None: keep it).
        on_progress: called with the number of paragraphs adapted so far.
        """
        ...


def build_prompt(
    paragraphs: list[str],
    level: str,
    target_language: str | None,
) -> str:
    joined = "\n\n".join(
        f"[PARAGRAPH_{index}]: {text}" for index, text in enumerate(paragraphs)
    )
    learner = f"for a language learner at CEFR level {level}"
    if target_language:
        task = (
            "Translate the following text into the language with code "
            f'"{target_language}" and simplify it {learner}.'
        )
    else:
        task = f"Rewrite the following text {learner}."
    return (
        f"{task} Preserve the inner tags and existing structure. "
        "Keep every [PARAGRAPH_N]: marker in your answer "
        f"and do not add any other text: \n\n{joined}"
    )


def count_finished_paragraphs(streamed: str) -> int:
    """Paragraphs fully received so far: the last marker seen may still be streaming."""
    return max(len(PARAGRAPH_MARKER.findall(streamed)) - 1, 0)


def parse_adapted_paragraphs(answer: str, expected_count: int) -> list[str]:
    adapted = {int(index): text.strip() for index, text in PARAGRAPH.findall(answer)}
    if sorted(adapted) != list(range(expected_count)):
        msg = (
            f"The language model returned {len(adapted)} paragraphs "
            f"instead of {expected_count}."
        )
        raise TextAdaptationError(msg)
    return [adapted[index] for index in range(expected_count)]


class OpenAiTextAdapter:
    def __init__(self, client=None) -> None:
        self._client = client
        self.model = settings.OPENAI_MODEL
        self.max_completion_tokens = settings.OPENAI_MAX_COMPLETION_TOKENS

    @property
    def client(self):
        if self._client is None:
            from openai import OpenAI  # noqa: PLC0415 - only the worker needs it

            if not settings.OPENAI_API_KEY:
                msg = "OPENAI_API_KEY is not set."
                raise TextAdaptationError(msg)
            self._client = OpenAI(
                api_key=settings.OPENAI_API_KEY,
                timeout=settings.OPENAI_REQUEST_TIMEOUT,
            )
        return self._client

    def adapt(
        self,
        paragraphs: list[str],
        level: str,
        target_language: str | None = None,
        on_progress: Callable[[int], None] | None = None,
    ) -> list[str]:
        prompt = build_prompt(paragraphs, level, target_language)
        # A retried conversion doesn't pay again for the batches already done
        cache_key = self._cache_key(prompt)
        cached = cache.get(cache_key)
        if cached is not None:
            if on_progress:
                on_progress(len(paragraphs))
            return cached

        answer = self._request_completion(prompt, on_progress)
        adapted = parse_adapted_paragraphs(answer, len(paragraphs))
        cache.set(cache_key, adapted, CACHE_TIMEOUT)
        return adapted

    def _cache_key(self, prompt: str) -> str:
        digest = hashlib.sha256(f"{self.model}|{prompt}".encode()).hexdigest()
        return f"openai-text-adaptation:{digest}"

    def _request_completion(
        self,
        prompt: str,
        on_progress: Callable[[int], None] | None,
    ) -> str:
        stream = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
            max_completion_tokens=self.max_completion_tokens,
            reasoning_effort=settings.OPENAI_REASONING_EFFORT,
            stream=True,
        )

        parts: list[str] = []
        reported = 0
        for chunk in stream:
            if not chunk.choices:
                continue
            delta = chunk.choices[0].delta.content
            if not delta:
                continue
            parts.append(delta)
            # A marker is complete only once its closing ":" arrives
            if ":" in delta:
                finished = count_finished_paragraphs("".join(parts))
                if finished > reported:
                    reported = finished
                    if on_progress:
                        on_progress(reported)

        answer = "".join(parts)
        if not answer.strip():
            msg = "The language model returned an empty response while adapting text."
            raise TextAdaptationError(msg)
        return answer
