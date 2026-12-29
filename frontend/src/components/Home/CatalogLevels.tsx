import { useQuery } from '@tanstack/react-query'
import { getCatalogLevelsApi } from '../../api/catalog'
import { catalogQueryKeys } from '../../api/queryKeys'
import { getLevelBooksPath } from '../../handlers/levelBooks'
import { getLanguageName } from '../../handlers/languageHandlers'
import ButtonLink from '../Elements/Button/ButtonLink'
import Title from '../Title/Title'

const CatalogLevels = () => {
	const { data: levels = [] } = useQuery({
		queryKey: catalogQueryKeys.levels,
		queryFn: getCatalogLevelsApi,
	})

	if (levels.length === 0) return null

	return (
		<section>
			<Title titleType="h5" as="h2" className="mb-4">
				Browse by level
			</Title>
			<ul className="flex flex-wrap gap-3">
				{levels.map((catalogLevel) => (
					<li key={getLevelBooksPath(catalogLevel)}>
						<ButtonLink to={getLevelBooksPath(catalogLevel)} variant="soft" size="small">
							{getLanguageName(catalogLevel.language)} {catalogLevel.level}
						</ButtonLink>
					</li>
				))}
			</ul>
		</section>
	)
}

export default CatalogLevels
