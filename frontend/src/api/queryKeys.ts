export const bookQueryKeys = {
	lists: ['books'] as const,
	list: (params: Record<string, string>, startPage: number) =>
		['books', 'list', params, startPage] as const,
	detail: (bookId: string) => ['book', bookId] as const,
	content: (bookId: string, versionKey: string) => ['bookContent', bookId, versionKey] as const,
	textPage: (
		bookId: string,
		versionKey: string,
		parsedAt: string | null | undefined,
		page: number,
	) => ['bookTextPage', bookId, versionKey, parsedAt, page] as const,
}

export const catalogQueryKeys = {
	levels: ['catalogLevels'] as const,
}

export const aboutQueryKeys = {
	text: ['about'] as const,
}

export const authQueryKeys = {
	session: ['auth', 'session'] as const,
	account: ['auth', 'account'] as const,
}

export const notificationQueryKeys = {
	all: ['notifications'] as const,
}
