import type { ReactNode } from 'react'
import ConfettiIcon from '../components/Elements/SVGElements/ConfettiIcon'

export type ConversionStep = 1 | 2 | 3

export const CONVERSION_STEPS_COUNT = 3

interface StepParams {
	bookTitle?: string
}

interface BookConversionStep {
	title: (params: StepParams) => ReactNode
	description: (params: StepParams) => ReactNode
}

export const BOOK_CONVERSION_STEPS: Record<ConversionStep, BookConversionStep> = {
	1: {
		title: () => (
			<>
				Read Public Books in <span className="bg-brand-text">Any Level.</span>
			</>
		),
		description: () =>
			'Upload a public-domain EPUB and pick your target language and CEFR level. We’ll adapt the vocabulary and sentences — the story stays untouched.',
	},
	2: {
		title: () => 'Converting your book...',
		description: () => 'We are adapting the content to your selected level.',
	},
	3: {
		title: () => (
			<>
				Your book is{' '}
				<span className="bg-clip-text bg-gradient-to-r from-accent to-sunset-glow text-transparent">
					ready!
				</span>
				<ConfettiIcon className="inline -mt-2 sm:-mt-3 ml-2 size-9 sm:size-12" />
			</>
		),
		description: ({ bookTitle }) =>
			bookTitle ? (
				<>
					A new version of <span className="font-semibold text-ink">{bookTitle}</span> has been
					added to your Library
				</>
			) : (
				'Your book has been added to your Library.'
			),
	},
}
