import { useSearchParams } from 'react-router-dom'
import LargeGridBooksList from '../components/Lists/LargeGridBooksList/LargeGridBooksList'
import { BOOKS_LISTS, type BOOKS_LIST_TYPES } from '../types/book'

const Library = () => {
	const [params] = useSearchParams()

	const librariesList = params.get('list') ?? BOOKS_LISTS.public_library.value

	const isBooksListType = (value: string): value is BOOKS_LIST_TYPES => {
		return Object.values(BOOKS_LISTS).some((item) => item.value === value)
	}

	const listType: BOOKS_LIST_TYPES = isBooksListType(librariesList)
		? librariesList
		: BOOKS_LISTS.public_library.value

	return <LargeGridBooksList listType={listType} isShowFilters={true} />
}

export default Library
