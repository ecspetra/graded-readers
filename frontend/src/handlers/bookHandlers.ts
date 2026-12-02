import type { GradedVersion, GradedVersionSummary } from '../types/book'
import { capitalize } from '../utils/string'

export const formatAuthors = (authors: string[]) => authors.join(', ')

export const formatTag = (tag: string) => capitalize(tag.replace(/-/g, ' '))

export const isVersionInProgress = ({ status }: GradedVersionSummary) =>
	status === 'processing' || status === 'pending'

export const isBookInConversionProcess = (book: { gradedVersions: GradedVersionSummary[] }) =>
	book.gradedVersions.some(isVersionInProgress)

export const getDownloadableVersions = (versions: GradedVersion[]) =>
	versions.filter((version) => version.status === 'done' && version.file)

export const formatReadingTime = (minutes: number | null) => {
	if (!minutes) return '—'
	if (minutes < 60) return `${minutes} min`
	const hours = Math.floor(minutes / 60)
	const rest = minutes % 60
	return rest ? `${hours} h ${rest} min` : `${hours} h`
}
