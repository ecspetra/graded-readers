import axios, { type AxiosInstance } from 'axios'
import { camelToSnake, snakeToCamel } from './caseConverter'

// Django аутентифицирует по сессионной cookie, а на изменяющие запросы ждёт
// заголовок X-CSRFToken со значением cookie csrftoken. Запросы идут на тот же
// origin (в dev через proxy в vite.config.ts), поэтому axios подставит токен сам.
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
		(err) => {
			if (err.response?.data) {
				err.response.data = snakeToCamel(err.response.data)
			}
			return Promise.reject(err)
		},
	)

	return client
}

// django-allauth headless, browser-клиент (сессии + cookie)
export const authApi = createClient('/_allauth/browser/v1')

// Эндпоинты DRF проекта (config/api_router.py)
export const api = createClient('/api')
