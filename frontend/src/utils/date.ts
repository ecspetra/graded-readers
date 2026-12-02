const MINUTE_MS = 60_000

export const formatTimeAgo = (dateString: string, now = Date.now()) => {
	const minutes = Math.floor((now - new Date(dateString).getTime()) / MINUTE_MS)
	if (minutes < 1) return 'just now'
	if (minutes < 60) return `${minutes}m ago`
	const hours = Math.floor(minutes / 60)
	if (hours < 24) return `${hours}h ago`
	return `${Math.floor(hours / 24)}d ago`
}
