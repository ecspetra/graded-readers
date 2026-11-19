import axios, { isAxiosError, type AxiosInstance } from 'axios'
import { camelToSnake, snakeToCamel } from './caseConverter'

const createClient = (baseURL: string): AxiosInstance => {
	const client = axios.create({
		baseURL,
		withCredentials: true,
		xsrfCookieName: 'csrftoken',
		xsrfHeaderName: 'X-CSRFToken',
		headers: {
			'Content-Type': 'application/json',
		},
	})

	client.interceptors.request.use((cfg) => {
		if (cfg.data instanceof FormData) {
			delete cfg.headers['Content-Type']
		} else if (cfg.data) {
			cfg.data = camelToSnake(cfg.data)
		}
		if (cfg.params) {
			cfg.params = camelToSnake(cfg.params)
		}
		return cfg
	})

	client.interceptors.response.use(
		(response) => {
			if (response.data) {
				response.data = snakeToCamel(response.data)
			}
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

export const authApi = createClient('/_allauth/browser/v1')

export const api = createClient('/api')
