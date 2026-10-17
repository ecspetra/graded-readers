import { type ReactNode } from 'react'
import ConfettiIcon from '../components/Elements/SVGElements/ConfettiIcon'

export type ConversionStep = 1 | 2 | 3

type TitleParams = {
	name?: string
}

type BookConversionSteps = {
	title: (params?: TitleParams) => ReactNode
	description: (params?: TitleParams) => ReactNode
}

export const BOOK_CONVERSION_SEPS: Record<ConversionStep, BookConversionSteps> = {
	1: {
		title: () => (
			<>
				Read Public Books in{' '}
				<span className="bg-[linear-gradient(to_right,rgb(var(--color-royal-lilac)),rgb(var(--color-blush-pink)),rgb(var(--color-sunset-glow)),rgb(var(--color-light-orchid)),rgb(var(--color-light-blue)))] bg-clip-text text-transparent">
					Any Level.
				</span>
			</>
		),
		description: () =>
			"Upload a public-domain EPUB and pick your target language and CEFR level. We'll adapt the vocabulary and sentences — the story stays untouched.",
	},
	2: {
		title: () => <>Converting your book...</>,
		description: () => 'We are adapting the content to your selected level.',
	},
	3: {
		title: () => (
			<>
				Your book is{' '}
				<span className="bg-clip-text bg-gradient-to-r from-royal_lilac to-sunset_glow text-transparent">
					ready!
				</span>
				<ConfettiIcon classNames="inline size-12 -mt-3 ml-2" />
			</>
		),
		description: (params?: TitleParams) => {
			if (!params?.name) {
				return 'Your book has been added to your Library.'
			}

			return (
				<>
					A new version of{' '}
					<span className="font-semibold text-text_primary_color">{params.name}</span> has been
					added to your Library
				</>
			)
		},
	},
}
