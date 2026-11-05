import React from 'react'
import CrownIcon from '../SVGElements/CrownIcon'

interface ProLabelProps {
	classNames?: string
	isDarkStyle?: boolean
}

const ProLabel: React.FC<ProLabelProps> = ({ classNames = '' }) => {
	return (
		<span
			className={`inline-flex items-center gap-1 bg-light-orange/10 px-2 py-1 rounded-full font-extrabold text-honey-gold text-xs ${classNames}`}
		>
			<CrownIcon color="var(--palette-honey-gold)" classNames="size-4" />
			PRO
		</span>
	)
}

export default ProLabel
