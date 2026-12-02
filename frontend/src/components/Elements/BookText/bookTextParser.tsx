import parse, { type DOMNode, type HTMLReactParserOptions, Text } from 'html-react-parser'
import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'

const CHAPTER_NUMBER = /^(\s*(?:\d+[.):]?|[IVXLCDM]+[.):])\s+)/
const TOKEN = /(\p{L}[\p{L}\p{M}\p{N}'’-]*|\s+|[^\p{L}\p{M}\p{N}\s]+)/gu
const SENTENCE = /[^.!?]+[.!?]*/g
const WORD_START = /^\p{L}/u

interface SentenceRange {
	start: number
	end: number
	text: string
}

export const normalizeWord = (word: string) => word.replace(/[^\p{L}\p{M}\p{N}'-]+/gu, '')

export const toWordKey = (word: string) => normalizeWord(word).toLowerCase()

const isHeadingStart = (node: DOMNode) => {
	const { parent } = node
	return (
		parent !== null &&
		'name' in parent &&
		/^h[1-6]$/.test(parent.name) &&
		parent.children[0] === node
	)
}

const getSentenceRanges = (text: string): SentenceRange[] =>
	Array.from(text.matchAll(SENTENCE), (match) => ({
		start: match.index,
		end: match.index + match[0].length,
		text: match[0].trim(),
	}))

const findSentence = (ranges: SentenceRange[], offset: number) =>
	ranges.find(({ start, end }) => offset >= start && offset < end)?.text ?? ''

const renderTextNode = (text: string, isHeading: boolean, savedWordKeys: ReadonlySet<string>) => {
	const chapterNumber = isHeading ? (CHAPTER_NUMBER.exec(text)?.[1] ?? '') : ''
	const sentences = getSentenceRanges(text)
	let offset = chapterNumber.length

	const tokens = text
		.slice(chapterNumber.length)
		.split(TOKEN)
		.map((part, index): ReactNode => {
			const start = offset
			offset += part.length
			if (!WORD_START.test(part)) return part

			return (
				<span
					key={index}
					data-word={part}
					data-sentence={findSentence(sentences, start)}
					className={cn(
						'rounded-sm font-medium hover:bg-accent/20 cursor-pointer',
						savedWordKeys.has(toWordKey(part)) &&
							'underline decoration-accent decoration-2 underline-offset-4',
					)}
				>
					{part}
				</span>
			)
		})

	return (
		<>
			{chapterNumber && <span className="font-normal">{chapterNumber}</span>}
			{tokens}
		</>
	)
}

export const parseBookHtml = (html: string, savedWordKeys: ReadonlySet<string>) => {
	const options: HTMLReactParserOptions = {
		replace: (node) => {
			if (node instanceof Text) {
				return renderTextNode(node.data, isHeadingStart(node), savedWordKeys)
			}
			return undefined
		},
	}
	return parse(html, options)
}
