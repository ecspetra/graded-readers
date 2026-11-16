import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useEffect } from 'react'
import { getBookContentApi, getBookTextPageApi } from '../api/books'
import { type BookTextSource } from '../types/book'

const STATUS_POLL_INTERVAL_MS = 3000

const is404 = (error: unknown) => isAxiosError(error) && error.response?.status === 404

// Текст книги для читалки: метаданные (статус разбора, число страниц,
// оглавление) и одна страница по номеру. Страницы собирает бэкенд — ровно N
// слов на страницу; соседние страницы подгружаются заранее, чтобы листание
// было мгновенным.
export const useBookText = (source: BookTextSource, requestedPage: number) => {
	const queryClient = useQueryClient()
	const sourceKey = [source.bookId, source.versionId ?? 'original']

	const metaQuery = useQuery({
		queryKey: ['bookContent', ...sourceKey],
		queryFn: () => getBookContentApi(source),
		retry: (failureCount, error) => !is404(error) && failureCount < 2,
		// Пока бэкенд разбирает EPUB, периодически проверяем статус
		refetchInterval: (query) => {
			const status = query.state.data?.status
			return status === 'pending' || status === 'processing' ? STATUS_POLL_INTERVAL_MS : false
		},
	})

	const meta = metaQuery.data
	const isTextReady = meta?.status === 'done'
	const totalPages = meta?.totalPages ?? 0
	// Сохранённая страница может оказаться за концом текста (например, после
	// повторного разбора книги) — тогда открываем последнюю
	const pageNumber = totalPages ? Math.min(Math.max(requestedPage, 1), totalPages) : requestedPage
	// parsedAt в ключе: после повторного разбора страницы загружаются заново
	const pageQueryKey = (number: number) => ['bookTextPage', ...sourceKey, meta?.parsedAt, number]

	const pageQuery = useQuery({
		queryKey: pageQueryKey(pageNumber),
		queryFn: () => getBookTextPageApi(source, pageNumber),
		enabled: isTextReady && pageNumber >= 1 && pageNumber <= totalPages,
		staleTime: Infinity,
		// Пока грузится следующая страница, показываем текущую, а не лоадер —
		// но только в пределах того же текста
		placeholderData: (previous, previousQuery) =>
			previousQuery?.queryKey[1] === sourceKey[0] && previousQuery?.queryKey[2] === sourceKey[1]
				? previous
				: undefined,
	})

	useEffect(() => {
		if (!isTextReady) return
		for (const neighbour of [pageNumber + 1, pageNumber - 1]) {
			if (neighbour < 1 || neighbour > totalPages) continue
			queryClient.prefetchQuery({
				queryKey: pageQueryKey(neighbour),
				queryFn: () => getBookTextPageApi(source, neighbour),
				staleTime: Infinity,
			})
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isTextReady, pageNumber, totalPages, meta?.parsedAt, source.bookId, source.versionId])

	return {
		meta,
		pageNumber,
		totalPages,
		page: pageQuery.data,
		isMetaLoading: metaQuery.isLoading,
		isMissing: is404(metaQuery.error),
		isError: metaQuery.isError || pageQuery.isError,
		retry: () => (metaQuery.isError ? metaQuery.refetch() : pageQuery.refetch()),
	}
}
