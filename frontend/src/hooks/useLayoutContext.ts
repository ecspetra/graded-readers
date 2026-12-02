import { useContext } from 'react'
import { LayoutContext } from '../context/LayoutContext'

export const useLayoutContext = () => {
	const context = useContext(LayoutContext)
	if (!context) throw new Error('useLayoutContext must be used inside LayoutProvider')
	return context
}
