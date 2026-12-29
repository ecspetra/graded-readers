import type { AboutPoint } from '../../api/about'

const AboutList = ({ points }: { points: AboutPoint[] }) => (
	<dl className="px-5 sm:px-6 divide-y divide-line card">
		{points.map(({ title, text }) => (
			<div key={title} className="gap-x-8 gap-y-1 grid md:grid-cols-[14rem_1fr] py-5">
				<dt className="font-bold text-ink">{title}</dt>
				<dd className="text-ink-soft text-base">{text}</dd>
			</div>
		))}
	</dl>
)

export default AboutList
