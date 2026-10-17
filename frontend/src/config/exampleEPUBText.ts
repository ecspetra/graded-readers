import aliceCover from '../assets/covers/alice-in-wonderland.svg'
import prideCover from '../assets/covers/pride-and-prejudice.svg'

// Reader-page demo content. Both books below are public domain, so this is
// the real opening text of each — not a paraphrase or a placeholder.
export const EXAMPLE_EPUB_TEXT = [
	{
		id: '1',
		title: "Alice's Adventures in Wonderland",
		author: 'Lewis Carroll',
		coverUrl: aliceCover,
		language: ['en'],
		level: ['A2'],
		pages: [
			{
				id: 'ch1a',
				content:
					'<p>Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, “and what is the use of a book,” thought Alice, “without pictures or conversations?”</p><p>So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her.</p><p>There was nothing so very remarkable in that; nor did Alice think it so very much out of the way to hear the Rabbit say to itself, “Oh dear! Oh dear! I shall be late!” — but when the Rabbit actually took a watch out of its waistcoat-pocket, and looked at it, and then hurried on, Alice started to her feet, for it flashed across her mind that she had never before seen a rabbit with either a waistcoat-pocket, or a watch to take out of it, and burning with curiosity, she ran across the field after it, and was just in time to see it pop down a large rabbit-hole under the hedge.</p>',
				index: 0,
				wordCount: 250,
			},
			{
				id: 'ch1b',
				content:
					'<p>In another moment down went Alice after it, never once considering how in the world she was to get out again.</p><p>The rabbit-hole went straight on like a tunnel for some way, and then dipped suddenly down, so suddenly that Alice had not a moment to think about stopping herself before she found herself falling down what seemed to be a very deep well.</p><p>Either the well was very deep, or she fell very slowly, for she had plenty of time as she went down to look about her and to wonder what was going to happen next. First, she tried to look down and make out what she was coming to, but it was too dark to see anything; then she looked at the sides of the well, and noticed that they were filled with cupboards and book-shelves; here and there she saw maps and pictures hung upon pegs.</p><p>Down, down, down. Would the fall never come to an end? “I wonder how many miles I’ve fallen by this time?” she said aloud. “I must be getting somewhere near the centre of the earth.”</p>',
				index: 1,
				wordCount: 210,
			},
		],
		metadata: {
			language: 'en',
			publisher: 'Macmillan',
			published: '1865-11-26',
			description:
				'A bored young girl follows a white rabbit down a hole into a nonsensical underground world.',
		},
	},
	{
		id: '4',
		title: 'Pride and Prejudice',
		author: 'Jane Austen',
		coverUrl: prideCover,
		language: ['en'],
		level: ['B1'],
		pages: [
			{
				id: 'ch1',
				content:
					'<p>It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.</p><p>However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered as the rightful property of some one or other of their daughters.</p><p>“My dear Mr. Bennet,” said his lady to him one day, “have you heard that Netherfield Park is let at last?”</p><p>Mr. Bennet replied that he had not.</p><p>“But it is,” returned she; “for Mrs. Long has just been here, and she told me all about it.”</p><p>Mr. Bennet made no answer.</p><p>“Do not you want to know who has taken it?” cried his wife impatiently.</p><p>“You want to tell me, and I have no objection to hearing it.”</p><p>This was invitation enough.</p><p>“Why, my dear, you must know, Mrs. Long says that Netherfield is taken by a young man of large fortune from the north of England; that he came down on Monday in a chaise and four to see the place, and was so much delighted with it, that he agreed with Mr. Morris immediately; that he is to take possession before Michaelmas, and some of his servants are to be in the house by the end of next week.”</p>',
				index: 0,
				wordCount: 260,
			},
		],
		metadata: {
			language: 'en',
			publisher: 'T. Egerton, Whitehall',
			published: '1813-01-28',
			description:
				'Elizabeth Bennet navigates manners, morality, and misunderstandings with the proud Mr. Darcy.',
		},
	},
]
