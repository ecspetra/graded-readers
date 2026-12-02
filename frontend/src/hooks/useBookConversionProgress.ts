import { skipToken, useQuery } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useState } from 'react'
import { getBookApi } from '../api/books'
import { bookQueryKeys } from '../api/queryKeys'
import { isVersionInProgress } from '../handlers/bookHandlers'
import type { ApiBookDetail } from '../types/book'

const POLL_INTERVAL_MS = 5000
const CREEP_TICK_MS = 200
const CREEP_FACTOR = 0.03
const CREEP_AHEAD = 5

const getProgressCeiling = (progress: number) =>
	progress >= 100 ? 100 : Math.min(99, progress + CREEP_AHEAD)

interface UseBookConversionProgressOptions {
	enabled?: boolean
	onDone?: (book: ApiBookDetail) => void
}

export const useBookConversionProgress = (
	bookId: string,
	gradedVersionId: string | undefined,
	{ enabled = true, onDone }: UseBookConversionProgressOptions = {},
) => {
	const [trackedVersionId, setTrackedVersionId] = useState(gradedVersionId)

	const { data: book } = useQuery({
		queryKey: bookQueryKeys.detail(bookId),
		queryFn: enabled ? () => getBookApi(bookId) : skipToken,
		refetchInterval: (query) => {
			const tracked = query.state.data?.gradedVersions.find((v) => v.id === trackedVersionId)
			return tracked && !isVersionInProgress(tracked) ? false : POLL_INTERVAL_MS
		},
	})

	const gradedVersion =
		(trackedVersionId
			? book?.gradedVersions.find((version) => version.id === trackedVersionId)
			: book?.gradedVersions.find(isVersionInProgress)) ?? null

	if (!trackedVersionId && gradedVersion) setTrackedVersionId(gradedVersion.id)

	const status = gradedVersion?.status
	const handleDone = useEffectEvent(() => {
		if (book) onDone?.(book)
	})

	useEffect(() => {
		if (status === 'done') handleDone()
	}, [status])

	const realProgress = gradedVersion?.progress ?? 0
	const [displayedProgress, setDisplayedProgress] = useState(0)

	useEffect(() => {
		if (!enabled || status === 'failed') return

		const ceiling = getProgressCeiling(realProgress)
		const tick = setInterval(() => {
			setDisplayedProgress((prev) => {
				const next = Math.max(prev, realProgress)
				return next + (ceiling - next) * CREEP_FACTOR
			})
		}, CREEP_TICK_MS)

		return () => clearInterval(tick)
	}, [realProgress, enabled, status])

	return {
		gradedVersion,
		isFailed: status === 'failed',
		displayedProgress: Math.round(displayedProgress),
	}
}
