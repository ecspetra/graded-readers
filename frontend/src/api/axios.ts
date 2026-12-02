import axios, { isAxiosError, type AxiosInstance } from 'axios'
import { camelToSnake, snakeToCamel } from './caseConverter'

const createClient = (baseURL: string): AxiosInstance => {
	const client = axios.create({
		baseURL,
		withCredentials: true,
		xsrfCookieName: 'csrftoken',
		xsrfHeaderName: 'X-CSRFToken',
		headers: { 'Content-Type': 'application/json' },
	})

	client.interceptors.request.use((config) => {
		if (config.data instanceof FormData) {
			delete config.headers['Content-Type']
		} else if (config.data) {
			config.data = camelToSnake(config.data)
		}
		if (config.params) config.params = camelToSnake(config.params)
		return config
	})

	client.interceptors.response.use(
		(response) => {
			if (response.data) response.data = snakeToCamel(response.data)
			return response
		},
		(error: unknown) => {
			if (isAxiosError(error) && error.response?.data) {
				error.response.data = snakeToCamel(error.response.data)
			}
			return Promise.reject(error instanceof Error ? error : new Error(String(error)))
		},
	)

	return client
}

export const authApi = createClient('/api/auth')

export const api = createClient('/api')
