const isPlainObject = (value: unknown): value is Record<string, unknown> =>
	Object.prototype.toString.call(value) === '[object Object]'

const camelToSnakeKey = (key: string) =>
	key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)

const snakeToCamelKey = (key: string) =>
	key.replace(/_([a-z0-9])/g, (_match: string, letter: string) => letter.toUpperCase())

const transformKeys = (value: unknown, convertKey: (key: string) => string): unknown => {
	if (Array.isArray(value)) {
		return value.map((item) => transformKeys(item, convertKey))
	}

	if (isPlainObject(value)) {
		return Object.entries(value).reduce<Record<string, unknown>>((acc, [key, val]) => {
			acc[convertKey(key)] = transformKeys(val, convertKey)
			return acc
		}, {})
	}

	return value
}

export const camelToSnake = (value: unknown) => transformKeys(value, camelToSnakeKey)
export const snakeToCamel = (value: unknown) => transformKeys(value, snakeToCamelKey)
