export interface DrfPaginatedResponse<T> {
	count: number
	next: string | null
	previous: string | null
	results: T[]
}

export const MAX_PAGE_SIZE = 100

export const getNextPageParam = <T>(
	lastPage: DrfPaginatedResponse<T>,
	_pages: unknown[],
	lastPageParam: number,
) => (lastPage.next ? lastPageParam + 1 : undefined)

export const fetchAllPages = async <T>(
	fetchPage: (page: number) => Promise<DrfPaginatedResponse<T>>,
): Promise<T[]> => {
	const items: T[] = []
	for (let page = 1; ; page++) {
		const data = await fetchPage(page)
		items.push(...data.results)
		if (!data.next) return items
	}
}
