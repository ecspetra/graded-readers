import { useSearchParams } from 'react-router-dom'
import LargeGridBooksList from '../components/Lists/LargeGridBooksList/LargeGridBooksList'
import { BOOKS_LISTS, type BOOKS_LIST_TYPES } from '../types/book'

const DEFAULT_LIST_TYPE = BOOKS_LISTS.public_library.value

const isBooksListType = (value: string | null): value is BOOKS_LIST_TYPES =>
	Object.values(BOOKS_LISTS).some((item) => item.value === value)

const parseListType = (value: string | null): BOOKS_LIST_TYPES =>
	isBooksListType(value) ? value : DEFAULT_LIST_TYPE

const Library = () => {
	const [params] = useSearchParams()
	const listType = parseListType(params.get('list'))

	return <LargeGridBooksList listType={listType} isShowFilters={true} />
}

export default Library
