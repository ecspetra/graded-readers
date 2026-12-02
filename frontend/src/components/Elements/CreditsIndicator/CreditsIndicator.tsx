import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { cn } from '../../../lib/cn'
import Overline from '../Overline/Overline'
import StatValue from '../StatValue/StatValue'
import ArrowIcon from '../SVGElements/ArrowIcon'
import CreditsIcon from '../SVGElements/CreditsIcon'
import Tooltip from '../Tooltip/Tooltip'

type CreditsIndicatorVariant = 'card' | 'icon' | 'profile'

interface CreditsIndicatorProps {
	variant?: CreditsIndicatorVariant
}

interface ConversionsLinkProps {
	children: ReactNode
	isCompact?: boolean
	ariaLabel?: string
}

const ConversionsLink = ({ children, isCompact = false, ariaLabel }: ConversionsLinkProps) => (
	<Link
		to={ROUTES.CONVERSIONS}
		aria-label={ariaLabel}
		className={cn(
			'relative block p-0.5 rounded-2xl text-left gradient-border-animated before:absolute before:inset-0 before:rounded-2xl before:bg-[linear-gradient(to_right,var(--palette-light-blue),var(--palette-royal-lilac),var(--palette-blush-pink),var(--palette-royal-lilac))] before:opacity-20 before:blur-md before:transition-opacity before:duration-300 hover:before:opacity-40',
			isCompact ? 'size-10' : 'w-full',
		)}
	>
		<span className="absolute inset-0 bg-[linear-gradient(to_top_left,var(--surface-card)_10%,transparent_50%)] rounded-2xl" />
		<span
			className={cn(
				'relative flex flex-col justify-center bg-card rounded-[calc(1rem-2px)] size-full',
				isCompact ? 'items-center p-0' : 'p-4',
			)}
		>
			{children}
		</span>
	</Link>
)

const CreditsIndicator = ({ variant = 'card' }: CreditsIndicatorProps) => {
	const { user, isAccountLoaded, conversionsLeft, conversionsLimit } = useAuth()

	if (!user || !isAccountLoaded) return null

	const isOut = conversionsLeft === 0

	if (variant === 'profile') {
		return (
			<div className="flex justify-between items-center gap-4 my-5 py-4 border-line border-y">
				<Overline>Free conversions left</Overline>
				<StatValue value={conversionsLeft} total={conversionsLimit} />
			</div>
		)
	}

	if (variant === 'icon') {
		const label = isOut ? 'Free conversions used up' : `${conversionsLeft} free conversions left`
		return (
			<Tooltip content={label} side="right">
				<ConversionsLink isCompact ariaLabel={label}>
					<CreditsIcon className="size-7" />
				</ConversionsLink>
			</Tooltip>
		)
	}

	return (
		<div className="w-full">
			<ConversionsLink>
				<span className="flex items-center gap-1 font-bold text-ink">
					{isOut
						? 'Free conversions used'
						: `${conversionsLeft} of ${conversionsLimit} conversions left`}
					<ArrowIcon className="flex-none size-4 -rotate-45" />
				</span>
				<span className="mt-1 font-medium text-ink-muted text-sm">
					{isOut
						? 'You’ve converted your free books. More conversions are coming soon'
						: 'Convert any EPUB to your language and level for free'}
				</span>
			</ConversionsLink>
		</div>
	)
}

export default CreditsIndicator
