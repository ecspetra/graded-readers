import parse, { type HTMLReactParserOptions } from 'html-react-parser'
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

const BookText: React.FC<BookTextProps> = ({ content, fontSize = 18, lineHeight = 1.8 }) => {
	const options: HTMLReactParserOptions = {
		replace: (domNode) => {
			if (domNode.type === 'text') {
				const paragraphText = domNode.data
				const parts = paragraphText.split(
					/(\p{L}[\p{L}\p{M}\p{N}'’-]*|\s+|[^\p{L}\p{M}\p{N}\s]+)/gu,
				)

				return (
					<>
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
