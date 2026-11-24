export const getProgressLabel = (percent: number): string => {
	if (percent === 100) return 'Finished!'
	if (percent >= 90) return 'Almost finished!'
	if (percent >= 75) return 'Great progress!'
	if (percent >= 50) return 'Halfway there!'
	return 'Keep reading!'
}
