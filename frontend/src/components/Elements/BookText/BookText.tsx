import parse, { type DOMNode, type HTMLReactParserOptions } from 'html-react-parser'
import React from 'react'
import HighlightedWord from '../HighlightedWord/HighlightedWord'
import './BookText.scss'

interface BookTextProps {
	content: string
	fontSize?: number
	lineHeight?: number
}

const extractSentence = (paragraphText: string, word: string): string => {
	const sentences = paragraphText.match(/[^.!?]+[.!?]*/g) ?? [paragraphText]
	const lower = word.toLowerCase()
	const found = sentences.find((s) => s.toLowerCase().includes(lower))
	return found ? found.trim() : ''
}

// Номер в начале заголовка главы: «1. », «12) », «IV. »
// (у римского номера знак после обязателен, иначе «I Remember» тоже совпало бы)
const CHAPTER_NUMBER = /^(\s*(?:\d+[.):]?|[IVXLCDM]+[.):])\s+)/

const isHeadingStart = (node: DOMNode) => {
	const parent = node.parent
	return (
		parent !== null &&
		'name' in parent &&
		/^h[1-6]$/.test(parent.name) &&
		parent.children[0] === node
	)
}

const BookText: React.FC<BookTextProps> = ({ content, fontSize = 18, lineHeight = 1.8 }) => {
	const options: HTMLReactParserOptions = {
		replace: (domNode) => {
			if (domNode.type === 'text') {
				const paragraphText = domNode.data
				// Номер главы не выделяется жирным, как остальной заголовок
				const chapterNumber = isHeadingStart(domNode)
					? (paragraphText.match(CHAPTER_NUMBER)?.[1] ?? '')
					: ''
				const parts = paragraphText.slice(chapterNumber.length).split(
					/(\p{L}[\p{L}\p{M}\p{N}'’-]*|\s+|[^\p{L}\p{M}\p{N}\s]+)/gu,
				)

				return (
					<>
						{chapterNumber && (
							<span className="book-text__chapter-number">{chapterNumber}</span>
						)}
						{parts.map((part, i) =>
							/^\p{L}/u.test(part) ? (
								<HighlightedWord
									key={i}
									word={part}
									sentence={extractSentence(paragraphText, part)}
								/>
							) : (
								part
							),
						)}
					</>
				)
			}
		},
	}

	const renderContent = (c: string) => parse(c, options)

	return (
		<div className="mb-8 book-text" style={{ fontSize: `${fontSize}px`, lineHeight }}>
			{renderContent(content)}
		</div>
	)
}

export default BookText
