import React from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import ArrowIcon from '../SVGElements/ArrowIcon'
import CreditsIcon from '../SVGElements/CreditsIcon'
import Tooltip from '../Tooltip/Tooltip'

interface CreditsIndicatorProps {
	isSimpleIcon?: boolean
	isShowInProfile?: boolean
}

const ConversionsLink: React.FC<{ children: React.ReactNode; isSimpleIcon?: boolean }> = ({
	children,
	isSimpleIcon = false,
}) => {
	const blockSizeClassNames = isSimpleIcon ? 'w-10 h-10' : 'w-full'
	const blockPaddingClassNames = isSimpleIcon ? 'p-0' : 'p-4'

	const promoLinkClassName = `${blockSizeClassNames} block before:top-0 before:left-0 before:absolute relative upgrade-to-pro-border before:bg-[linear-gradient(to_right,var(--palette-light-blue),var(--palette-royal-lilac),var(--palette-blush-pink),var(--palette-royal-lilac))] before:opacity-20 hover:before:opacity-40 before:blur-md p-[2px] rounded-2xl before:w-full before:h-full text-left before:duration-300 before`

	return (
		<Link to={ROUTES.CONVERSIONS} className={promoLinkClassName}>
			<span className="top-1/2 left-1/2 absolute bg-[linear-gradient(to_top_left,var(--surface-card)_10%,transparent_50%)] rounded-2xl w-full h-full -translate-x-1/2 -translate-y-1/2" />
			<div
				className={`relative card-bg-color w-full h-full rounded-[calc(1rem-2px)] ${blockPaddingClassNames}`}
			>
				{children}
			</div>
		</Link>
	)
}

// Сколько бесплатных конвертаций осталось (оплаты пока нет)
const CreditsIndicator: React.FC<CreditsIndicatorProps> = ({
	isSimpleIcon = false,
	isShowInProfile = false,
}) => {
	const { user, isAccountLoaded, conversionsLeft, conversionsLimit } = useAuth()

	if (!user || !isAccountLoaded) return null

	if (isShowInProfile) {
		return (
			<div className="flex justify-between items-center mt-5 mb-5 py-4 border-line border-y">
				<span className="block font-extrabold text-ink-muted text-xs uppercase tracking-wider">
					Free conversions left
				</span>
				<span className="font-bold text-2xl tabular-nums">
					{conversionsLeft}
					<span className="font-semibold text-ink-muted text-base"> / {conversionsLimit}</span>
				</span>
			</div>
		)
	}

	const isOut = conversionsLeft === 0

	if (isSimpleIcon) {
		return (
			<Tooltip
				content={isOut ? 'Free conversions used up' : `${conversionsLeft} free conversions left`}
				side="right"
			>
				<ConversionsLink isSimpleIcon>
					<CreditsIcon classNames="size-7 relative top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
				</ConversionsLink>
			</Tooltip>
		)
	}

	const title = isOut ? 'Free conversions used' : `${conversionsLeft} of ${conversionsLimit} conversions left`
	const description = isOut
		? 'You’ve converted your free books. More conversions are coming soon'
		: 'Convert any EPUB to your language and level for free'

	return (
		<div className="w-full">
			<ConversionsLink>
				<p className="flex items-center gap-1 font-bold text-ink">
					{title}
					<ArrowIcon classNames="size-4 -rotate-45 flex-none" />
				</p>
				<p className="mt-1 font-medium text-ink-muted text-sm">{description}</p>
			</ConversionsLink>
		</div>
	)
}

export default CreditsIndicator
