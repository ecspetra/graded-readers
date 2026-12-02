import type { ReactElement } from 'react'
import { cn } from '../../../lib/cn'
import IconTile from '../SVGElements/IconTile'
import type { IconProps } from '../SVGElements/types'

export type StatisticsTone = 'royal-lilac' | 'sunset-glow' | 'light-blue'

export interface StatisticsItemData {
	title: string
	value: number
	tone: StatisticsTone
	Icon: (props: IconProps & { gradientColor?: string }) => ReactElement
}

const TONES: Record<StatisticsTone, { color: string; glow: string }> = {
	'royal-lilac': { color: 'var(--accent)', glow: 'corner-glow-royal-lilac' },
	'sunset-glow': { color: 'var(--palette-sunset-glow)', glow: 'corner-glow-sunset-glow' },
	'light-blue': { color: 'var(--palette-light-blue)', glow: 'corner-glow-light-blue' },
}

interface StatisticsItemProps {
	item: StatisticsItemData
	className?: string
}

const StatisticsItem = ({ item: { title, value, tone, Icon }, className }: StatisticsItemProps) => {
	const { color, glow } = TONES[tone]

	return (
		<div className={cn('relative p-5 sm:p-6 overflow-hidden card', className)}>
			<span aria-hidden="true" className={cn('absolute inset-0 rounded-2xl', glow)} />
			<span aria-hidden="true" className="-right-6 -bottom-4 absolute opacity-20 size-32">
				<Icon gradientColor={color} />
			</span>
			<div className="z-10 relative">
				<div className="flex items-center gap-4 mb-6 sm:mb-8">
					<IconTile icon={<Icon />} iconColor={color} />
					<span className="font-bold text-base">{title}</span>
				</div>
				<span className="font-bold text-2xl tabular-nums">{value}</span>
			</div>
		</div>
	)
}

export default StatisticsItem
