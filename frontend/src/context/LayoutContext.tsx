import type { ReactNode } from 'react'
import { createContext, useContext, useState } from 'react'

interface LayoutContextProps {
	sidebarWidth: number
	setSidebarWidth: (width: number) => void
	isMobileMenuOpen: boolean
	setIsMobileMenuOpen: (isOpen: boolean) => void
}

const LayoutContext = createContext<LayoutContextProps | undefined>(undefined)

export const LayoutProvider = ({ children }: { children: ReactNode }) => {
	const [sidebarWidth, setSidebarWidth] = useState(300)
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

	return (
		<LayoutContext.Provider
			value={{ sidebarWidth, setSidebarWidth, isMobileMenuOpen, setIsMobileMenuOpen }}
		>
			{children}
		</LayoutContext.Provider>
	)
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLayoutContext = () => {
	const ctx = useContext(LayoutContext)
	if (!ctx) throw new Error('useLayoutContext must be used inside LayoutProvider')
	return ctx
}
