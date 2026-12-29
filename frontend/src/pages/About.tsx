import { useQuery } from '@tanstack/react-query'
import { getAboutTextApi } from '../api/about'
import { aboutQueryKeys } from '../api/queryKeys'
import AboutSection from '../components/About/AboutSection'
import ButtonLink from '../components/Elements/Button/ButtonLink'
import PageLoader from '../components/Elements/SVGElements/PageLoader'
import ErrorState from '../components/PageLayout/ErrorState'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'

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
		<article className="z-10 flex flex-col gap-14 lg:gap-20 mx-auto w-full max-w-5xl">
			<header className="max-w-2xl">
				<Title titleType="h1" className="mb-4">
					About Graded Readers
				</Title>
				<p className="mb-8 text-ink-soft text-lg">{about.intro}</p>
				<div className="flex flex-wrap items-center gap-4">
					<ButtonLink to={ROUTES.LIBRARY} variant="primary">
						Browse the library
					</ButtonLink>
					<ButtonLink to={ROUTES.ADD_BOOK} variant="default">
						Convert a book
					</ButtonLink>
				</div>
			</header>
			{about.sections.map((section) => (
				<AboutSection key={section.title} {...section} />
			))}
		</article>
	)
}

export default About
