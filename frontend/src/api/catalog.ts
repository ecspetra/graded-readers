import type { CatalogLevel } from '../handlers/levelBooks'
import { api } from './axios'

export const getCatalogLevelsApi = async () => {
	const { data } = await api.get<CatalogLevel[]>('/catalog/levels/')
	return data
}
