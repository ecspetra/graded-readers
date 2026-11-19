import React, { createContext, useContext, useState } from 'react'

interface LayoutContextProps {
	// Ширина сайдбара на десктопе; на мобильных сайдбар выезжает поверх страницы
	sidebarWidth: number
	setSidebarWidth: (width: number) => void
	isMobileMenuOpen: boolean
	setIsMobileMenuOpen: (isOpen: boolean) => void
}

const LayoutContext = createContext<LayoutContextProps | undefined>(undefined)

export const LayoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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

// eslint-disable-next-line react-refresh/only-export-components -- хук живёт рядом со своим провайдером
export const useLayoutContext = () => {
	const ctx = useContext(LayoutContext)
	if (!ctx) throw new Error('useLayoutContext must be used inside LayoutProvider')
	return ctx
}
