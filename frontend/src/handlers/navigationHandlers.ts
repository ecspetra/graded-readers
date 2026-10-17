import { type NavigateFunction, type NavigateOptions } from 'react-router-dom'
import { ROUTE_PATHS, ROUTES } from '../constants/routes'

const withListParam = (path: string, fromList: string | null): string =>
	fromList ? `${path}?list=${fromList}` : path

export const getBookPageLink = (bookId: string | number, fromList: string | null): string =>
	withListParam(ROUTE_PATHS.bookPage(bookId), fromList)

export const getBookPageBackTarget = (fromList: string | null): string | number =>
	fromList ? withListParam(ROUTES.LIBRARY, fromList) : -1

export const getReaderExitTarget = (
	bookId: string | number,
	cameFromBookPage?: boolean,
): string | number => (cameFromBookPage ? -1 : ROUTE_PATHS.bookPage(bookId))

// navigate() has separate overloads for a path and for a history delta (number),
// so a `string | number` target computed ahead of time can't be passed straight
// through — this picks the matching overload at the call site.
export const goTo = (
	navigate: NavigateFunction,
	target: string | number,
	options?: NavigateOptions,
) => {
	if (typeof target === 'number') {
		navigate(target)
	} else {
		navigate(target, options)
	}
}
