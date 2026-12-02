import { type ReactNode, useMemo, useState } from 'react'
import { SIDEBAR_WIDTH } from '../../constants/layout'
import { LayoutContext } from '../../context/LayoutContext'

const LayoutProvider = ({ children }: { children: ReactNode }) => {
	const [sidebarWidth, setSidebarWidth] = useState<number>(SIDEBAR_WIDTH.expanded)
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

	const value = useMemo(
		() => ({ sidebarWidth, setSidebarWidth, isMobileMenuOpen, setIsMobileMenuOpen }),
		[sidebarWidth, isMobileMenuOpen],
	)

	return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>
}

export default LayoutProvider
