import { api } from './axios'

export interface AboutText {
	intro: string
	sections: { title: string; paragraphs: string[] }[]
}

export const getAboutTextApi = async () => {
	const { data } = await api.get<AboutText>('/about/')
	return data
}
