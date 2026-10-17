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

const UpgradeToProLink: React.FC<{ children: React.ReactNode; isSimpleIcon?: boolean }> = ({
	children,
	isSimpleIcon = false,
}) => {
	const blockSizeClassNames = isSimpleIcon ? 'w-10 h-10' : 'w-full'
	const blockPaddingClassNames = isSimpleIcon ? 'p-0' : 'p-4'

	const promoLinkClassName = `${blockSizeClassNames} block before:top-0 before:left-0 before:absolute relative upgrade-to-pro-border before:bg-[linear-gradient(to_right,rgb(var(--color-light-blue)),rgb(var(--color-royal-lilac)),rgb(var(--color-blush-pink)),rgb(var(--color-royal-lilac)))] before:opacity-20 hover:before:opacity-40 before:blur-md p-[2px] rounded-2xl before:w-full before:h-full text-left before:duration-300 before`

	return (
		<Link to={ROUTES.UPGRADE_TO_PRO} className={promoLinkClassName}>
			<span className="top-1/2 left-1/2 absolute bg-[linear-gradient(to_top_left,rgb(var(--color-card-white))_10%,transparent_50%)] rounded-2xl w-full h-full -translate-x-1/2 -translate-y-1/2" />
			<div
				className={`relative card-bg-color w-full h-full rounded-[calc(1rem-2px)] ${blockPaddingClassNames}`}
			>
				{children}
			</div>
		</Link>
	)
}

const CreditsIndicator: React.FC<CreditsIndicatorProps> = ({
	isSimpleIcon = false,
	isShowInProfile = false,
}) => {
	const { isProSubscribed, creditsLeft, isOutOfCredits } = useAuth()

	const hasFullAccess = isProSubscribed && !isOutOfCredits

	if (hasFullAccess && !isShowInProfile) return null

	if (hasFullAccess) {
		return (
			<div className="flex justify-between items-center mt-5 mb-5 py-4 border-mist_gray border-y">
				<span className="block font-extrabold text-text_secondary_color text-xs uppercase tracking-wider">
					Credits left
				</span>
				<span className="font-bold text-2xl">{creditsLeft}</span>
			</div>
		)
	}

	if (isSimpleIcon) {
		return (
			<Tooltip content="Credits used up" side="right">
				<UpgradeToProLink isSimpleIcon>
					<CreditsIcon classNames="size-7 relative top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
				</UpgradeToProLink>
			</Tooltip>
		)
	}

	const title = isProSubscribed ? 'Credits Used' : 'Upgrade to Pro'
	const description = isProSubscribed
		? "You've used all your credits. Buy more to convert books"
		: 'Unlock the ability to translate public domain books into other languages'

	return (
		<div className={isShowInProfile ? 'mt-5 mb-6 pt-6 pb-6 border-mist_gray border-y' : undefined}>
			<UpgradeToProLink>
				<p className="flex items-center gap-1 font-bold text-text_primary_color">
					{title}
					<ArrowIcon classNames="size-4 -rotate-45" />
				</p>
				<p className="mt-1 font-medium text-text_secondary_color text-sm">{description}</p>
			</UpgradeToProLink>
		</div>
	)
}

export default CreditsIndicator
