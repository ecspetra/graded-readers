import parse, { Text, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser'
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

const BookText = ({ content, fontSize = 18, lineHeight = 1.8 }: BookTextProps) => {
	const options: HTMLReactParserOptions = {
		replace: (domNode) => {
			if (domNode instanceof Text) {
				const paragraphText = domNode.data
				const chapterNumber = isHeadingStart(domNode)
					? (CHAPTER_NUMBER.exec(paragraphText)?.[1] ?? '')
					: ''
				const parts = paragraphText
					.slice(chapterNumber.length)
					.split(/(\p{L}[\p{L}\p{M}\p{N}'’-]*|\s+|[^\p{L}\p{M}\p{N}\s]+)/gu)

				return (
					<>
						{chapterNumber && <span className="book-text__chapter-number">{chapterNumber}</span>}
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
