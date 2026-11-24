import { useState } from 'react'

export const useExpandableList = <T>(items: T[], limit?: number) => {
	const [isExpanded, setIsExpanded] = useState(false)

	const canExpand = limit != null && !isExpanded && items.length > limit
	const visibleItems = limit != null && !isExpanded ? items.slice(0, limit) : items

	return {
		visibleItems,
		canExpand,
		expand: () => setIsExpanded(true),
	}
}
