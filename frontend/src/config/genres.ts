export const AVAILABLE_GENRES = [
	'Action',
	'Adventure',
	'Animation',
	'Biography',
	'Comedy',
	'Crime',
	'Documentary',
	'Drama',
	'Family',
	'Fantasy',
	'History',
	'Horror',
	'Music',
	'Mystery',
	'Romance',
	'Sci-Fi',
	'Thriller',
	'War',
	'Western',
]

export const GENRE = AVAILABLE_GENRES.map((genre) => ({
	value: genre,
	label: genre,
}))
