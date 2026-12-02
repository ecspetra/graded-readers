import type { NavigateFunction, NavigateOptions } from 'react-router-dom'
import { ROUTE_PATHS } from '../constants/routes'

export type NavigationTarget = string | number

export const getBookPageBackTarget = (fromList: string | null): NavigationTarget =>
	fromList ? ROUTE_PATHS.library(fromList) : -1

export const getReaderExitTarget = (
	bookId: string | number,
	cameFromBookPage: boolean,
): NavigationTarget => (cameFromBookPage ? -1 : ROUTE_PATHS.bookPage(bookId))

export const goTo = (
	navigate: NavigateFunction,
	target: NavigationTarget,
	options?: NavigateOptions,
) => {
	if (typeof target === 'number') void navigate(target)
	else void navigate(target, options)
}
