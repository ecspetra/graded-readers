"""Finding XML elements by name, whatever namespace the EPUB declares."""

from __future__ import annotations

from collections.abc import Iterable

from lxml import etree

from .markup import collapse_whitespace


def descendants(root: etree._Element, name: str) -> list[etree._Element]:
    return _named(root.iter(), name)


def children(parent: etree._Element, name: str) -> list[etree._Element]:
    return _named(parent, name)


def element_text(element: etree._Element) -> str:
    return collapse_whitespace("".join(element.itertext()))


def _named(elements: Iterable[etree._Element], name: str) -> list[etree._Element]:
    return [element for element in elements if _local_name(element) == name]


def _local_name(element: etree._Element) -> str:
    is_comment_or_instruction = not isinstance(element.tag, str)
    return "" if is_comment_or_instruction else etree.QName(element).localname
