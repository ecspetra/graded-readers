import type { ReactElement } from 'react'
import type { AboutPoint, AboutPointIcon } from '../../api/about'
import { cn } from '../../lib/cn'
import CurrentlyReadingIcon from '../Elements/SVGElements/CurrentlyReadingIcon'
import DownloadIcon from '../Elements/SVGElements/DownloadIcon'
import IconTile from '../Elements/SVGElements/IconTile'
import LanguageIcon from '../Elements/SVGElements/LanguageIcon'
import MagicIcon from '../Elements/SVGElements/MagicIcon'
import MyBooksIcon from '../Elements/SVGElements/MyBooksIcon'
import Title from '../Title/Title'

const ICONS: Record<AboutPointIcon, ReactElement<{ className?: string }>> = {
	book: <MyBooksIcon />,
	language: <LanguageIcon />,
	magic: <MagicIcon />,
	reader: <CurrentlyReadingIcon />,
	download: <DownloadIcon />,
}

const AboutCards = ({ points }: { points: AboutPoint[] }) => (
	<ul className={cn('gap-4 grid', points.length === 2 ? 'sm:grid-cols-2' : 'md:grid-cols-3')}>
		{points.map(({ title, text, icon }) => (
			<li key={title} className="p-5 sm:p-6 card">
				{icon && <IconTile icon={ICONS[icon]} />}
				<Title titleType="h5" as="h3" className="mt-4 mb-2">
					{title}
				</Title>
				<p className="text-ink-soft text-base">{text}</p>
			</li>
		))}
	</ul>
)

export default AboutCards
