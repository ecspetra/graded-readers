// src/context/LayoutContext.tsx
import React, { createContext, useContext, useState } from 'react'

interface LayoutContextProps {
	sidebarWidth: number
	setSidebarWidth: (width: number) => void
}

const LayoutContext = createContext<LayoutContextProps | undefined>(undefined)

export const LayoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [sidebarWidth, setSidebarWidth] = useState(300)

	return (
		<LayoutContext.Provider value={{ sidebarWidth, setSidebarWidth }}>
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
