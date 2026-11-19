import type { JSX } from 'react'
import MulticolorIcon from '../SVGElements/MulticolorIcon'

export type StatisticsBackgroundColor = 'royal-lilac' | 'sunset-glow' | 'light-blue'

export interface StatisticsItemData {
	icon: JSX.Element
	backgroundIcon: JSX.Element
	iconColor: string
	backgroundColor: StatisticsBackgroundColor
	title: string
	value: number
}

interface StatisticsItemProps {
	item: StatisticsItemData
	classNames?: string
}

const StatisticsItem = ({ item, classNames = '' }: StatisticsItemProps) => {
	return (
		<div className={`relative p-6 overflow-hidden card ${classNames}`}>
			<span
				className={`statistics-item-gradient-${item.backgroundColor} absolute top-0 left-0 w-full h-full rounded-2xl`}
			/>
			<span className="-right-6 -bottom-4 absolute opacity-20 size-32">{item.backgroundIcon}</span>
			<div className="z-10 relative">
				<div className="flex items-center gap-4 mb-8">
					<MulticolorIcon icon={item.icon} iconColor={item.iconColor} />
					<span className="block font-bold text-base">{item.title}</span>
				</div>
				<span className="font-bold text-2xl">{item.value}</span>
			</div>
		</div>
	)
}

export default StatisticsItem
