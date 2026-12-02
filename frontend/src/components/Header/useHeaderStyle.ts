import type { CSSProperties } from 'react'
import { useIsDesktop } from '../../hooks/useIsDesktop'
import { useLayoutContext } from '../../hooks/useLayoutContext'

const DESKTOP_GUTTER_PX = 48

export const useHeaderStyle = (): CSSProperties => {
	const { sidebarWidth } = useLayoutContext()
	const isDesktop = useIsDesktop()
	return isDesktop ? { width: `calc(100% - ${sidebarWidth + DESKTOP_GUTTER_PX}px)` } : {}
}
