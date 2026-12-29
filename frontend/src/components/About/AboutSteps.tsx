import type { AboutPoint } from '../../api/about'
import Title from '../Title/Title'

const AboutSteps = ({ points }: { points: AboutPoint[] }) => (
	<ol className="gap-8 grid md:grid-cols-3">
		{points.map(({ title, text }, index) => (
			<li key={title}>
				<span
					aria-hidden="true"
					className="flex justify-center items-center bg-gradient-to-t from-blush-pink to-accent mb-4 rounded-full size-10 font-extrabold text-on-solid"
				>
					{index + 1}
				</span>
				<Title titleType="h5" as="h3" className="mb-2">
					{title}
				</Title>
				<p className="text-ink-soft text-base">{text}</p>
			</li>
		))}
	</ol>
)

export default AboutSteps
