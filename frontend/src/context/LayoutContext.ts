import { createContext } from 'react'

export interface LayoutContextValue {
	sidebarWidth: number
	setSidebarWidth: (width: number) => void
	isMobileMenuOpen: boolean
	setIsMobileMenuOpen: (isOpen: boolean) => void
}

export const LayoutContext = createContext<LayoutContextValue | null>(null)
