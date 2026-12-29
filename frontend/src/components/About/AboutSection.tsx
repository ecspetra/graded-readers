import type { ComponentType } from 'react'
import type { AboutPoint, AboutSectionText } from '../../api/about'
import Title from '../Title/Title'
import AboutCards from './AboutCards'
import AboutList from './AboutList'
import AboutSteps from './AboutSteps'

const LAYOUTS: Record<AboutSectionText['layout'], ComponentType<{ points: AboutPoint[] }>> = {
	steps: AboutSteps,
	cards: AboutCards,
	list: AboutList,
}

const AboutSection = ({ title, intro, layout, points }: AboutSectionText) => {
	const Points = LAYOUTS[layout]

	return (
		<section>
			<Title titleType="h3" as="h2">
				{title}
			</Title>
			{intro && <p className="mt-2 text-ink-soft text-base">{intro}</p>}
			<div className="mt-6">
				<Points points={points} />
			</div>
		</section>
	)
}

export default AboutSection
