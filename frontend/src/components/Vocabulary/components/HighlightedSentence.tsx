import { escapeRegExp } from '../../../utils/string'

interface HighlightedSentenceProps {
	sentence: string
	word: string
}

const HighlightedSentence = ({ sentence, word }: HighlightedSentenceProps) => {
	const pattern = new RegExp(`(${escapeRegExp(word)})`, 'i')

	return (
		<>
			{sentence.split(pattern).map((part, index) =>
				index % 2 === 1 ? (
					<mark
						key={index}
						className="bg-transparent font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4"
					>
						{part}
					</mark>
				) : (
					part
				),
			)}
		</>
	)
}

export default HighlightedSentence
