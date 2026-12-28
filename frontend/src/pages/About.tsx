import { useQuery } from '@tanstack/react-query'
import { getAboutTextApi } from '../api/about'
import { aboutQueryKeys } from '../api/queryKeys'
import PageLoader from '../components/Elements/SVGElements/PageLoader'
import ErrorState from '../components/PageLayout/ErrorState'
import Title from '../components/Title/Title'

const About = () => {
	const {
		data: about,
		isLoading,
		refetch,
	} = useQuery({ queryKey: aboutQueryKeys.text, queryFn: getAboutTextApi, staleTime: Infinity })

	if (isLoading) return <PageLoader isCentered />
	if (!about) {
		return (
			<ErrorState
				title="Couldn’t load the page"
				text="Check your connection and try again."
				onRetry={() => void refetch()}
			/>
		)
	}

	return (
		<article className="z-10 mx-auto w-full max-w-3xl">
			<Title titleType="h2" as="h1">
				About Graded Readers
			</Title>
			<p className="mb-10 text-ink-soft text-lg">{about.intro}</p>
			{about.sections.map(({ title, paragraphs }) => (
				<section key={title} className="mb-10">
					<Title titleType="h4" as="h2" className="mb-4">
						{title}
					</Title>
					{paragraphs.map((paragraph) => (
						<p key={paragraph} className="mb-4 text-base">
							{paragraph}
						</p>
					))}
				</section>
			))}
		</article>
	)
}

export default About
