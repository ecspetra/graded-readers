import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useEffectEvent } from 'react'
import { getBookContentApi, getBookTextPageApi } from '../api/books'
import { isNotFoundError } from '../api/errors'
import { bookQueryKeys } from '../api/queryKeys'
import { ORIGINAL_TEXT_SOURCE } from '../store/useReaderStore'
import type { BookContentStatus, BookTextSource } from '../types/book'

const STATUS_POLL_INTERVAL_MS = 3000

export const isContentPending = (status: BookContentStatus | undefined) =>
	status === 'pending' || status === 'processing'

const clampPage = (page: number, totalPages: number) =>
	totalPages ? Math.min(Math.max(page, 1), totalPages) : page

export const useBookText = (source: BookTextSource, requestedPage: number) => {
	const queryClient = useQueryClient()
	const versionKey = source.versionId ?? ORIGINAL_TEXT_SOURCE

	const metaQuery = useQuery({
		queryKey: bookQueryKeys.content(source.bookId, versionKey),
		queryFn: () => getBookContentApi(source),
		retry: (failureCount, error) => !isNotFoundError(error) && failureCount < 2,
		refetchInterval: (query) =>
			isContentPending(query.state.data?.status) ? STATUS_POLL_INTERVAL_MS : false,
	})

	const meta = metaQuery.data
	const isTextReady = meta?.status === 'done'
	const totalPages = meta?.totalPages ?? 0
	const pageNumber = clampPage(requestedPage, totalPages)
	const isValidPage = (page: number) => page >= 1 && page <= totalPages

	const pageQueryOptions = (page: number) => ({
		queryKey: bookQueryKeys.textPage(source.bookId, versionKey, meta?.parsedAt, page),
		queryFn: () => getBookTextPageApi(source, page),
		staleTime: Infinity,
	})

	const pageQuery = useQuery({
		...pageQueryOptions(pageNumber),
		enabled: isTextReady && isValidPage(pageNumber),
		placeholderData: (previous, previousQuery) =>
			previousQuery?.queryKey[1] === source.bookId && previousQuery.queryKey[2] === versionKey
				? previous
				: undefined,
	})

	const prefetchNeighbours = useEffectEvent((page: number) => {
		for (const neighbour of [page + 1, page - 1]) {
			if (isValidPage(neighbour)) {
				queryClient.query(pageQueryOptions(neighbour)).catch(() => undefined)
			}
		}
	})

	useEffect(() => {
		if (isTextReady) prefetchNeighbours(pageNumber)
	}, [isTextReady, pageNumber, totalPages, meta?.parsedAt, source.bookId, versionKey])

	return {
		meta,
		pageNumber,
		totalPages,
		page: pageQuery.data,
		isMetaLoading: metaQuery.isLoading,
		isMissing: isNotFoundError(metaQuery.error),
		isError: metaQuery.isError || pageQuery.isError,
		retry: () => void (metaQuery.isError ? metaQuery.refetch() : pageQuery.refetch()),
	}
}
