export const toPercent = (fraction: number) => Math.round(fraction * 100)

export const parsePageParam = (value: string | null) => {
	const page = Number(value)
	return Number.isInteger(page) && page > 0 ? page : 1
}
