import { useSearchParams } from 'react-router-dom'
import LargeGridBooksList from '../components/Lists/LargeGridBooksList/LargeGridBooksList'
import { ROUTE_PATHS } from '../constants/routes'
import { BOOKS_LISTS, parseListType } from '../types/book'
import { parsePageParam } from '../utils/number'

const Library = () => {
	const [params] = useSearchParams()
	const listType = parseListType(params.get('list'))
	const isPublicLibrary = listType === BOOKS_LISTS.public_library.value

	return (
		<LargeGridBooksList
			key={listType}
			listType={listType}
			isShowFilters
			startPage={isPublicLibrary ? parsePageParam(params.get('page')) : 1}
			getPagePath={isPublicLibrary ? ROUTE_PATHS.publicLibraryPage : undefined}
		/>
	)
}

export default Library
