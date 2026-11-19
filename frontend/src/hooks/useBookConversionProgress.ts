import { useEffect, useState } from 'react'
import { getBookApi } from '../api/books'
import { type ApiBookDetail, type GradedVersion } from '../types/book'

const POLL_INTERVAL_MS = 5000
const CREEP_TICK_MS = 200
const CREEP_FACTOR = 0.03

// The backend only reports progress in coarse steps (0 / 50 / 100), so the bar
// would otherwise sit frozen between polls. This creeps the displayed value toward
// a ceiling just short of the next known checkpoint, so it never overtakes real data.
const getProgressCeiling = (progress: number) => {
	if (progress >= 100) return 100
	if (progress >= 50) return 90
	return 45
}

interface UseBookConversionProgressOptions {
	enabled?: boolean
	onDone?: (book: ApiBookDetail) => void
}

// Shared by the "book conversion" wizard step and the "my books" list card, so
// both surfaces poll and animate an in-progress conversion identically. When
// gradedVersionId is omitted, the first non-finished version is tracked.
export const useBookConversionProgress = (
	bookId: string,
	gradedVersionId: string | undefined,
	{ enabled = true, onDone }: UseBookConversionProgressOptions = {},
) => {
	const [gradedVersion, setGradedVersion] = useState<GradedVersion | null>(null)
	const [displayedProgress, setDisplayedProgress] = useState(0)

	// GET /books/{book}/graded-versions only creates a new version, there's no
	// endpoint to fetch a single one — so progress is polled off GET /books/{book},
	// which already returns the full gradedVersions array for the book.
	useEffect(() => {
		if (!enabled) return

		let isCancelled = false
		// poll() вызывается до присваивания и может обратиться к intervalId, поэтому let, а не const
		// eslint-disable-next-line prefer-const
		let intervalId: ReturnType<typeof setInterval>
		// Once a version is found, keep tracking it by id even after its status
		// moves past processing/pending — otherwise the "find the pending one"
		// fallback below would lose it the moment it flips to done and onDone
		// would never fire.
		let trackedVersionId = gradedVersionId

		const poll = async () => {
			try {
				const book = await getBookApi(bookId)
				const version = trackedVersionId
					? book.gradedVersions?.find((v) => v.id === trackedVersionId)
					: book.gradedVersions?.find((v) => v.status === 'processing' || v.status === 'pending')
				if (isCancelled || !version) return

				trackedVersionId = version.id
				setGradedVersion(version)

				if (version.status === 'done') {
					clearInterval(intervalId)
					onDone?.(book)
				}
			} catch {
				// a single failed poll shouldn't stop tracking progress, just retry next tick
			}
		}

		poll()
		intervalId = setInterval(poll, POLL_INTERVAL_MS)

		return () => {
			isCancelled = true
			clearInterval(intervalId)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [bookId, gradedVersionId, enabled])

	const realProgress = gradedVersion?.progress ?? 0

	useEffect(() => {
		if (!enabled) return

		const ceiling = getProgressCeiling(realProgress)

		const tick = setInterval(() => {
			setDisplayedProgress((prev) => {
				const next = Math.max(prev, realProgress)
				return next + (ceiling - next) * CREEP_FACTOR
			})
		}, CREEP_TICK_MS)

		return () => clearInterval(tick)
	}, [realProgress, enabled])

	return { gradedVersion, displayedProgress: Math.round(displayedProgress) }
}
