import React from 'react'
import CrownIcon from '../SVGElements/CrownIcon'

interface ProLabelProps {
	classNames?: string
	isDarkStyle?: boolean
}

const ProLabel: React.FC<ProLabelProps> = ({ classNames = '' }) => {
	return (
		<span
			className={`inline-flex items-center gap-1 bg-[rgba(var(--color-light-orange),0.1)] px-2 py-1 rounded-full font-extrabold text-honey_gold text-xs ${classNames}`}
		>
			<CrownIcon color="rgb(var(--color-honey-gold))" classNames="size-4" />
			PRO
		</span>
	)
}

export default ProLabel
