import { api } from './axios'

export type AboutPointIcon = 'book' | 'language' | 'magic' | 'reader' | 'download'

export interface AboutPoint {
	title: string
	text: string
	icon: AboutPointIcon | null
}

export interface AboutSectionText {
	title: string
	intro: string
	layout: 'steps' | 'cards' | 'list'
	points: AboutPoint[]
}

export interface AboutText {
	intro: string
	sections: AboutSectionText[]
}

export const getAboutTextApi = async () => {
	const { data } = await api.get<AboutText>('/about/')
	return data
}
