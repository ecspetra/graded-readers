import { useSearchParams } from 'react-router-dom'
import LargeGridBooksList from '../components/Lists/LargeGridBooksList/LargeGridBooksList'
import { parseListType } from '../types/book'

const Library = () => {
	const [params] = useSearchParams()
	const listType = parseListType(params.get('list'))

	return <LargeGridBooksList key={listType} listType={listType} isShowFilters />
}

export default Library
