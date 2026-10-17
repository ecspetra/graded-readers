import { type ReactNode } from 'react'

export const highlightWordInSentence = (sentence: string, word: string): ReactNode => {
	const regex = new RegExp(`(${word})`, 'i')
	const parts = sentence.split(regex)
	return parts.map((part, i) =>
		regex.test(part) ? (
			<span key={i} className="font-bold text-text_primary_color">
				{part}
			</span>
		) : (
			part
		),
	)
}
