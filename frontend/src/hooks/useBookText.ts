import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useEffect, useEffectEvent } from 'react'
import { getBookContentApi, getBookTextPageApi } from '../api/books'
import { bookQueryKeys } from '../api/queryKeys'
import { type BookTextSource } from '../types/book'

const STATUS_POLL_INTERVAL_MS = 3000

const is404 = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export const useBookText = (source: BookTextSource, requestedPage: number) => {
	const queryClient = useQueryClient()
	const versionKey = source.versionId ?? 'original'

	const metaQuery = useQuery({
		queryKey: bookQueryKeys.content(source.bookId, versionKey),
		queryFn: () => getBookContentApi(source),
		retry: (failureCount, error) => !is404(error) && failureCount < 2,
		refetchInterval: (query) => {
			const status = query.state.data?.status
			return status === 'pending' || status === 'processing' ? STATUS_POLL_INTERVAL_MS : false
		},
	})

	const meta = metaQuery.data
	const isTextReady = meta?.status === 'done'
	const totalPages = meta?.totalPages ?? 0
	const pageNumber = totalPages ? Math.min(Math.max(requestedPage, 1), totalPages) : requestedPage
	const pageQueryKey = (number: number) =>
		bookQueryKeys.textPage(source.bookId, versionKey, meta?.parsedAt, number)

	const pageQuery = useQuery({
		queryKey: pageQueryKey(pageNumber),
		queryFn: () => getBookTextPageApi(source, pageNumber),
		enabled: isTextReady && pageNumber >= 1 && pageNumber <= totalPages,
		staleTime: Infinity,
		placeholderData: (previous, previousQuery) =>
			previousQuery?.queryKey[1] === source.bookId && previousQuery.queryKey[2] === versionKey
				? previous
				: undefined,
	})

	const prefetchPage = useEffectEvent((number: number) => {
		queryClient
			.query({
				queryKey: pageQueryKey(number),
				queryFn: () => getBookTextPageApi(source, number),
				staleTime: Infinity,
			})
			.catch(() => undefined)
	})

	useEffect(() => {
		if (!isTextReady) return
		for (const neighbour of [pageNumber + 1, pageNumber - 1]) {
			if (neighbour >= 1 && neighbour <= totalPages) prefetchPage(neighbour)
		}
	}, [isTextReady, pageNumber, totalPages, meta?.parsedAt, source.bookId, versionKey])

	return {
		meta,
		pageNumber,
		totalPages,
		page: pageQuery.data,
		isMetaLoading: metaQuery.isLoading,
		isMissing: is404(metaQuery.error),
		isError: metaQuery.isError || pageQuery.isError,
		retry: () => void (metaQuery.isError ? metaQuery.refetch() : pageQuery.refetch()),
	}
}
