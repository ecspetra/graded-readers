import { useSearchParams } from 'react-router-dom'

export const useFromListParam = (): string | null => {
	const [searchParams] = useSearchParams()
	return searchParams.get('list')
}
