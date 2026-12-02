import { cn } from '../../../lib/cn'
import ErrorIcon from '../SVGElements/ErrorIcon'
import InfoIcon from '../SVGElements/InfoIcon'
import SuccessIcon from '../SVGElements/SuccessIcon'
import type { ToastType } from '../Toast/toastTypes'

export type StatusType = ToastType

interface StatusIconProps {
	type: StatusType
	className?: string
}

const STATUS_ICONS = {
	success: { Icon: SuccessIcon, color: 'var(--success)' },
	info: { Icon: InfoIcon, color: 'var(--accent)' },
	warning: { Icon: InfoIcon, color: 'var(--palette-sunset-glow)' },
	error: { Icon: ErrorIcon, color: 'var(--danger)' },
} as const

const StatusIcon = ({ type, className }: StatusIconProps) => {
	const { Icon, color } = STATUS_ICONS[type]
	return <Icon color={color} className={cn('flex-none size-5', className)} />
}

export default StatusIcon
