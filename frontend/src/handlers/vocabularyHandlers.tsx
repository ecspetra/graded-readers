import { type ReactNode } from 'react'

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Слово в цитате помечается так же, как сохранённое слово в ридере: лиловое подчёркивание
export const highlightWordInSentence = (sentence: string, word: string): ReactNode => {
	const regex = new RegExp(`(${escapeRegExp(word)})`, 'i')
	const parts = sentence.split(regex)
	return parts.map((part, i) =>
		regex.test(part) ? (
			<span
				key={i}
				className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4"
			>
				{part}
			</span>
		) : (
			part
		),
	)
}
