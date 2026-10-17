import { type JSX } from 'react'
import MulticolorIcon from '../SVGElements/MulticolorIcon'

interface StatisticsItemProps {
	item: {
		icon: JSX.Element
		backgroundIcon: JSX.Element
		iconColor: string
		backgroundColor: string
		title: string
		value: number
	}
}

const StatisticsItem: React.FC<StatisticsItemProps> = ({ item }) => {
	return (
		<div className="relative p-6 overflow-hidden card">
			<span
				className={`statistics-item-gradient-${item.backgroundColor} absolute top-0 left-0 w-full h-full rounded-2xl`}
			/>
			<span className="-right-6 -bottom-4 absolute opacity-20 size-32">{item.backgroundIcon}</span>
			<div className="z-10 relative">
				<div className="flex justify-start items-center gap-4 mb-8">
					<MulticolorIcon icon={item.icon} iconColor={item.iconColor} />
					<span className="block font-bold text-base">{item.title}</span>
				</div>
				<span className="font-bold text-2xl">{item.value}</span>
			</div>
		</div>
	)
}

export default StatisticsItem
