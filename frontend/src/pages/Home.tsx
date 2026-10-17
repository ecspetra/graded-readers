import React from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Elements/Button/Button'
import CurrentlyReadingIcon from '../components/Elements/SVGElements/CurrentlyReadingIcon'
import FinishedBooksIcon from '../components/Elements/SVGElements/FinishedBooksIcon'
import HeroFormIllustration from '../components/Elements/SVGElements/HeroFormIllustration'
import LandingIllustrationAdapt from '../components/Elements/SVGElements/LandingIllustrationAdapt'
import LandingIllustrationVocab from '../components/Elements/SVGElements/LandingIllustrationVocab'
import MagicIcon from '../components/Elements/SVGElements/MagicIcon'
import MainPageImage1 from '../components/Elements/SVGElements/MainPageImage1'
import ProgressIcon from '../components/Elements/SVGElements/ProgressIcon'
import PublicLibraryIcon from '../components/Elements/SVGElements/PublicLibraryIcon'
import VocabularyIcon from '../components/Elements/SVGElements/VocabularyIcon'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'
import { useThemeContext } from '../context/ThemeContext'

import bookCover1 from '../assets/covers/great-gatsby.svg'
import bookCover2 from '../assets/covers/pride-and-prejudice.svg'
import bookCover3 from '../assets/covers/alice-in-wonderland.svg'
import bookCover4 from '../assets/covers/study-in-scarlet.svg'
import bookCover5 from '../assets/covers/frankenstein.svg'
import bookCover6 from '../assets/covers/moby-dick.svg'

const LEVEL_COLORS: Record<string, string> = {
	A1: 'bg-[rgba(50,214,83,0.12)] text-[rgb(40,140,60)]',
	A2: 'bg-[rgba(125,190,220,0.15)] text-[rgb(60,140,180)]',
	B1: 'bg-[rgba(151,118,189,0.15)] text-royal_lilac',
	B2: 'bg-[rgba(151,118,189,0.25)] text-royal_lilac',
	C1: 'bg-[rgba(255,136,88,0.18)] text-sunset_glow',
	C2: 'bg-[rgba(255,136,88,0.28)] text-sunset_glow',
}

const LIBRARY_BOOKS = [
	{
		title: 'The Great Gatsby',
		author: 'F. Scott Fitzgerald',
		level: 'B1',
		genre: 'Classic',
		cover: bookCover1,
	},
	{
		title: 'Pride and Prejudice',
		author: 'Jane Austen',
		level: 'B2',
		genre: 'Romance',
		cover: bookCover2,
	},
	{
		title: "Alice's Adventures in Wonderland",
		author: 'Lewis Carroll',
		level: 'A2',
		genre: 'Fantasy',
		cover: bookCover3,
	},
	{
		title: 'A Study in Scarlet',
		author: 'Arthur Conan Doyle',
		level: 'B1',
		genre: 'Mystery',
		cover: bookCover4,
	},
	{
		title: 'Frankenstein',
		author: 'Mary Shelley',
		level: 'C1',
		genre: 'Horror',
		cover: bookCover5,
	},
	{
		title: 'Moby-Dick',
		author: 'Herman Melville',
		level: 'C1',
		genre: 'Adventure',
		cover: bookCover6,
	},
]

const STEPS = [
	{
		stage: '1.0',
		title: 'Upload your book',
		desc: 'Upload any EPUB file — a classic, a bestseller, or any book you love. Up to 50 MB.',
		icon: FinishedBooksIcon,
		iconColor: 'text-royal_lilac',
	},
	{
		stage: '2.0',
		title: 'Choose your level',
		desc: 'Select your CEFR level from A1 to C2. The AI rewrites vocabulary and sentences — the story stays exactly the same.',
		icon: MagicIcon,
		iconColor: 'text-[rgb(var(--color-light-blue))]',
	},
	{
		stage: '3.0',
		title: 'Read & save vocabulary',
		desc: 'Read directly in the browser. Tap any word to save it with full sentence context. Download the adapted EPUB anytime.',
		icon: CurrentlyReadingIcon,
		iconColor: 'text-sunset_glow',
	},
	{
		stage: '4.0',
		title: 'No book? Use our library',
		desc: '5,000+ pre-adapted books across all levels and genres — ready to read, no upload needed.',
		icon: PublicLibraryIcon,
		iconColor: 'text-royal_lilac',
	},
]

const ORIGINAL_TEXT =
	'"His very person and appearance were such as to strike the attention of the most casual observer. In height he was rather over six feet, and so excessively lean that he seemed to be considerably taller."'

const ADAPTED_TEXT =
	'"He was very tall — more than six feet. He was also very thin, which made him look even taller. His eyes were sharp and bright."'

const Home: React.FC = () => {
	const navigate = useNavigate()
	const { isLightTheme } = useThemeContext()

	const sectionBg = isLightTheme ? 'bg-[#F7F7FB]' : 'bg-slate_black'
	const cardBg = isLightTheme ? 'bg-white' : 'bg-[rgb(var(--color-slate-black))]'
	const mockBg = isLightTheme ? 'bg-[#F7F7FB]' : 'bg-iron_gray'
	const tagBg = isLightTheme
		? 'bg-[#F0EEF7] text-text_secondary_color'
		: 'bg-iron_gray text-text_secondary_color'
	const divider = isLightTheme ? 'bg-[#E8E6F0]' : 'bg-iron_gray'
	const ruleColor = isLightTheme ? 'border-[#E8E6F0]' : 'border-iron_gray'

	return (
		<div className="w-full overflow-x-clip">
			{/* ── HERO — split diptych, 7/5, left-biased ─────────────────── */}
			<section className="items-center gap-10 lg:gap-16 grid grid-cols-1 lg:grid-cols-[7fr_5fr] mx-auto px-8 w-full max-w-7xl min-h-[calc(100vh-56px)]">
				<div className="landing-reveal flex flex-col" style={{ '--i': 0 } as React.CSSProperties}>
					<h1 className="mb-5 font-extrabold text-text_primary_color text-5xl lg:text-6xl leading-[1.08]">
						Read what you love, <span className="text-royal_lilac">at your level</span>
					</h1>
					<p className="mb-10 max-w-md text-text_secondary_color text-xl leading-relaxed">
						Upload any book and our AI adapts it to your exact reading level — or browse 5,000+
						ready-to-read books in our library.
					</p>
					<div className="flex flex-wrap items-center gap-3">
						<Button buttonType="primary" onClick={() => navigate(ROUTES.ADD_BOOK)}>
							Convert a book free
						</Button>
						<Button buttonType="default" onClick={() => navigate(ROUTES.LIBRARY)}>
							Browse library
						</Button>
					</div>
				</div>
				<div
					className="landing-reveal justify-self-center max-w-full lg:max-w-none overflow-hidden"
					style={{ '--i': 1 } as React.CSSProperties}
				>
					<MainPageImage1 />
				</div>
			</section>

			{/* ── AI ADAPTATION — diptych, illustration left ──────────────── */}
			<section className={`py-20 lg:py-28 ${sectionBg}`}>
				<div className="items-center gap-12 lg:gap-16 grid grid-cols-1 lg:grid-cols-2 mx-auto px-8 max-w-7xl">
					<LandingIllustrationAdapt classNames="w-full max-w-sm mx-auto lg:mx-0 order-2 lg:order-1" />
					<div className="order-1 lg:order-2">
						<Title titleType="h2" classNames="!mb-5 !leading-tight">
							Your book, <span className="text-royal_lilac">your level</span>
						</Title>
						<p className="mb-6 text-text_secondary_color leading-relaxed">
							Upload any EPUB. Our AI rewrites vocabulary and sentence complexity while keeping the
							original story completely intact. Choose any of the 6 CEFR levels — A1 to C2.
						</p>
						<ul className="space-y-3 mb-8 text-text_secondary_color">
							{[
								'Story and plot always preserved — only the language changes',
								'Download the adapted EPUB or read directly in the browser',
								'Works for any language — English, French, Spanish & more',
							].map((item) => (
								<li key={item} className="flex items-start gap-3">
									<span className="flex-none bg-royal_lilac mt-2 rounded-full size-1.5" />
									{item}
								</li>
							))}
						</ul>
						<Button
							buttonType="primary"
							onClick={() => navigate(ROUTES.ADD_BOOK)}
							classNames="!px-9 !h-[54px] !text-base !rounded-2xl"
						>
							Try your first conversion free
						</Button>
					</div>
				</div>
			</section>

			{/* ── HOW IT WORKS — numbered step sequence ────────────────────── */}
			<section id="how-it-works" className="py-20 lg:py-28 scroll-mt-16">
				<div className="mx-auto px-8 max-w-7xl">
					<header className="mb-16 max-w-xl">
						<Title titleType="h2" classNames="!mb-3 !leading-tight">
							How our platform makes reading easier
						</Title>
						<p className="text-text_secondary_color">
							Four steps from any book to a comfortable read at your level.
						</p>
					</header>

					<ol className="gap-x-8 gap-y-12 grid grid-cols-1 lg:grid-cols-4">
						{STEPS.map((step) => {
							const Icon = step.icon
							return (
								<li
									key={step.stage}
									className={`flex flex-col pt-5 border-t-2 ${step.stage === '1.0' ? 'border-royal_lilac' : ruleColor}`}
								>
									<div className="flex items-center gap-2 mb-4">
										<span
											className={`font-headline font-extrabold text-2xl tabular-nums ${step.iconColor}`}
										>
											{step.stage}
										</span>
										<Icon classNames={`size-5 flex-none ${step.iconColor}`} />
									</div>
									<h3 className="mb-2 font-bold text-lg">{step.title}</h3>
									<p className="mb-5 text-text_secondary_color text-sm leading-relaxed">
										{step.desc}
									</p>

									{step.stage === '1.0' && (
										<div className={`rounded-2xl p-4 flex items-center gap-3 mt-auto ${mockBg}`}>
											<div className="flex flex-none justify-center items-center bg-royal_lilac/20 rounded-lg w-9 h-12">
												<FinishedBooksIcon classNames="size-4 text-royal_lilac" />
											</div>
											<div className="flex-1 min-w-0">
												<div
													className={`h-2.5 rounded-full mb-2 w-24 ${isLightTheme ? 'bg-[#E0DCF0]' : 'bg-gunmetal_lavender'}`}
												/>
												<div
													className={`h-2 rounded-full w-16 ${isLightTheme ? 'bg-[#EAE7F5]' : 'bg-iron_gray'}`}
												/>
											</div>
										</div>
									)}

									{step.stage === '2.0' && (
										<div
											className={`rounded-2xl p-4 flex flex-wrap items-center gap-2 mt-auto ${mockBg}`}
										>
											{['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => (
												<span
													key={l}
													className={`px-2.5 py-1 rounded-full text-xs font-bold ${l === 'B1' ? 'bg-royal_lilac text-white shadow-md' : LEVEL_COLORS[l]}`}
												>
													{l}
												</span>
											))}
										</div>
									)}

									{step.stage === '3.0' && (
										<div className={`rounded-2xl p-4 space-y-2 mt-auto ${mockBg}`}>
											{['impeccable', 'perceive'].map((word, i) => (
												<div key={word} className="flex justify-between items-center">
													<span className="font-semibold text-sm">{word}</span>
													<span
														className={`text-xs px-2 py-0.5 rounded-full ${i === 0 ? 'bg-royal_lilac/10 text-royal_lilac' : tagBg}`}
													>
														saved
													</span>
												</div>
											))}
										</div>
									)}

									{step.stage === '4.0' && (
										<div className="flex gap-2 mt-auto">
											{[bookCover1, bookCover2, bookCover3].map((cover, i) => (
												<img
													key={i}
													src={cover}
													alt=""
													width={44}
													height={62}
													className="flex-none shadow-sm rounded-lg w-11 h-[62px] object-cover"
												/>
											))}
											<div
												className={`w-11 h-[62px] rounded-lg flex-none flex items-center justify-center ${isLightTheme ? 'bg-[#EAE7F5]' : 'bg-gunmetal_lavender'}`}
											>
												<span className="font-bold text-royal_lilac text-lg">+</span>
											</div>
										</div>
									)}
								</li>
							)
						})}
					</ol>
				</div>
			</section>

			{/* ── BEFORE / AFTER — proof, grid-break arrow ─────────────────── */}
			<section className={`py-20 lg:py-28 ${sectionBg}`}>
				<div className="mx-auto px-8 max-w-7xl">
					<header className="mb-14 max-w-xl">
						<Title titleType="h2" classNames="!mb-3 !leading-tight">
							See the difference for yourself
						</Title>
						<p className="text-text_secondary_color">
							The same Sherlock Holmes passage — original C2 and adapted to B1 by our AI.
						</p>
					</header>

					<div className="relative items-center gap-6 lg:gap-2 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] mb-12">
						<div className={`rounded-3xl p-8 ${cardBg} shadow-sm border ${ruleColor}`}>
							<div className="flex items-center gap-2 mb-5">
								<span
									className={`px-2.5 py-1 rounded-full text-xs font-bold ${LEVEL_COLORS['C2']}`}
								>
									C2
								</span>
								<span className="font-bold text-text_secondary_color text-xs uppercase tracking-wider">
									Original
								</span>
							</div>
							<p className="text-base italic leading-relaxed">{ORIGINAL_TEXT}</p>
						</div>

						<div className="flex lg:flex-col justify-center items-center py-2 lg:py-0 lg:px-4">
							<svg
								width="28"
								height="28"
								viewBox="0 0 24 24"
								fill="none"
								className="rotate-90 lg:rotate-0 text-royal_lilac"
							>
								<path
									d="M4 12h16m0 0-5-5m5 5-5 5"
									stroke="currentColor"
									strokeWidth="1.75"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</div>

						<div className={`rounded-3xl p-8 ${cardBg} shadow-sm border-2 border-royal_lilac/25`}>
							<div className="flex items-center gap-2 mb-5">
								<span
									className={`px-2.5 py-1 rounded-full text-xs font-bold ${LEVEL_COLORS['B1']}`}
								>
									B1
								</span>
								<span className="font-bold text-royal_lilac text-xs uppercase tracking-wider">
									Adapted by AI
								</span>
							</div>
							<p className="mb-5 text-base italic leading-relaxed">{ADAPTED_TEXT}</p>
							<div
								className={`flex items-center gap-2 pt-5 border-t text-text_secondary_color text-xs ${ruleColor}`}
							>
								<MagicIcon classNames="size-4 text-royal_lilac" />
								Vocabulary simplified · Sentences shortened · Meaning fully preserved
							</div>
						</div>
					</div>

					<div className="text-center">
						<Button
							buttonType="primary"
							onClick={() => navigate(ROUTES.ADD_BOOK)}
							buttonIcon={<MagicIcon classNames="size-5" />}
							classNames="!px-10 !h-[52px] !text-base"
						>
							Try it free — convert your first book
						</Button>
					</div>
				</div>
			</section>

			{/* ── VOCABULARY — diptych, text left ──────────────────────────── */}
			<section className="py-20 lg:py-28">
				<div className="items-center gap-12 lg:gap-16 grid grid-cols-1 lg:grid-cols-2 mx-auto px-8 max-w-7xl">
					<div>
						<Title titleType="h2" classNames="!mb-5 !leading-tight">
							Save words <span className="text-royal_lilac">as you read</span>
						</Title>
						<p className="mb-6 text-text_secondary_color leading-relaxed">
							Tap any word while reading to save it with the full sentence as context. All saved
							words go into your personal vocabulary list — organised by book and language.
						</p>
						<ul className="space-y-3 mb-8 text-text_secondary_color">
							{[
								'Words saved with sentence context for real learning',
								'Filter vocabulary by book, language, or search',
								'Track how many new words you gain per session',
							].map((item) => (
								<li key={item} className="flex items-center gap-3 text-sm">
									<span className="flex flex-none justify-center items-center bg-royal_lilac rounded-full size-5 font-bold text-[10px] text-white">
										✓
									</span>
									{item}
								</li>
							))}
						</ul>
						<Button
							buttonType="default"
							onClick={() => navigate(ROUTES.VOCABULARY)}
							buttonIcon={<VocabularyIcon classNames="size-5" />}
						>
							See vocabulary page
						</Button>
					</div>
					<LandingIllustrationVocab classNames="w-full max-w-sm mx-auto lg:ml-auto lg:mr-0" />
				</div>
			</section>

			{/* ── LEVELS — diptych, illustration left (alternated) ────────── */}
			<section className={`py-20 lg:py-28 ${sectionBg}`}>
				<div className="items-center gap-12 lg:gap-16 grid grid-cols-1 lg:grid-cols-2 mx-auto px-8 max-w-7xl">
					<div className="flex justify-center order-2 lg:order-1">
						<HeroFormIllustration classNames="w-full max-w-[420px] drop-shadow-lg" />
					</div>

					<div className="order-1 lg:order-2">
						<Title titleType="h2" classNames="!mb-5 !leading-tight">
							Reading should feel <span className="text-royal_lilac">effortless</span> — or{' '}
							<span className="text-sunset_glow">exhilarating</span>. You choose.
						</Title>
						<p className="mb-8 text-text_secondary_color leading-relaxed">
							Too difficult? Bring the language down to your level and enjoy the story without
							friction. Too easy? Step up the complexity and let every chapter sharpen your skills.
						</p>

						<div className="flex flex-col gap-4">
							<div
								className={`rounded-2xl p-6 border border-royal_lilac/15 ${isLightTheme ? 'bg-[rgba(151,118,189,0.04)]' : 'bg-[rgba(151,118,189,0.07)]'}`}
							>
								<h3 className="mb-3 font-bold">The original is too hard?</h3>
								<p className="mb-4 text-text_secondary_color text-sm leading-relaxed">
									Adapt down — same plot, same characters, just language that flows naturally for
									you right now.
								</p>
								<div className="flex items-center gap-2">
									<span
										className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${LEVEL_COLORS['C2']}`}
									>
										C2 Original
									</span>
									<svg width="24" height="10" viewBox="0 0 24 10" fill="none">
										<path
											d="M1 5h18M14 1l5 4-5 4"
											stroke="rgb(151,118,189)"
											strokeWidth="1.5"
											strokeLinecap="round"
											strokeLinejoin="round"
										/>
									</svg>
									<span
										className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${LEVEL_COLORS['B1']}`}
									>
										B1 Adapted
									</span>
								</div>
							</div>

							<div
								className={`rounded-2xl p-6 border border-sunset_glow/20 ${isLightTheme ? 'bg-[rgba(255,136,88,0.04)]' : 'bg-[rgba(255,136,88,0.07)]'}`}
							>
								<h3 className="mb-3 font-bold">Want to grow with every page?</h3>
								<p className="mb-4 text-text_secondary_color text-sm leading-relaxed">
									Adapt up — richer vocabulary, more complex sentences, the story you love becomes a
									language workout that actually sticks.
								</p>
								<div className="flex items-center gap-2">
									<span
										className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${LEVEL_COLORS['A2']}`}
									>
										A2 Original
									</span>
									<svg width="24" height="10" viewBox="0 0 24 10" fill="none">
										<path
											d="M1 5h18M14 1l5 4-5 4"
											stroke="rgb(255,136,88)"
											strokeWidth="1.5"
											strokeLinecap="round"
											strokeLinejoin="round"
										/>
									</svg>
									<span
										className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${LEVEL_COLORS['B2']}`}
									>
										B2 Adapted
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* ── LIBRARY PREVIEW — product card grid ──────────────────────── */}
			<section className="py-20 lg:py-28">
				<div className="mx-auto px-8 max-w-7xl">
					<header className="flex md:flex-row flex-col md:justify-between md:items-end gap-4 mb-14">
						<div className="max-w-xl">
							<Title titleType="h2" classNames="!mb-3 !leading-tight">
								Maximising the value of <span className="text-royal_lilac">5,000+ books</span>
							</Title>
							<p className="text-text_secondary_color">
								Pre-adapted books across all CEFR levels — ready to read without uploading anything.
							</p>
						</div>
						<Button
							buttonType="default"
							onClick={() => navigate(ROUTES.LIBRARY)}
							classNames="!px-9 !h-[54px] !text-base !rounded-2xl flex-none"
						>
							Browse all books
						</Button>
					</header>

					<div className="gap-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
						{LIBRARY_BOOKS.map((book) => (
							<div
								key={book.title}
								className={`landing-lift rounded-2xl p-5 flex items-start gap-4 cursor-pointer ${cardBg} shadow-sm border ${ruleColor}`}
								onClick={() => navigate(ROUTES.LIBRARY)}
							>
								<img
									src={book.cover}
									alt={book.title}
									width={48}
									height={68}
									className="flex-none shadow-sm rounded-lg w-12 h-[68px] object-cover"
								/>
								<div className="flex-1 min-w-0">
									<p className="font-bold text-sm truncate">{book.title}</p>
									<p className="mt-0.5 text-text_secondary_color text-xs truncate">{book.author}</p>
									<div className="flex items-center gap-2 mt-3">
										<span
											className={`px-2 py-0.5 rounded-full text-xs font-bold ${LEVEL_COLORS[book.level]}`}
										>
											{book.level}
										</span>
										<span className={`px-2 py-0.5 rounded-full text-xs ${tagBg}`}>
											{book.genre}
										</span>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ── PRICING — symmetric grid, centred head (coheres) ─────────── */}
			<section id="pricing" className={`py-20 lg:py-28 scroll-mt-16 ${sectionBg}`}>
				<div className="mx-auto px-8 max-w-7xl">
					<div className="mb-14 text-center">
						<Title titleType="h2" classNames="!mb-3 !leading-tight">
							Simple and transparent <span className="text-royal_lilac">pricing</span>
						</Title>
						<p className="text-text_secondary_color">Start for free — upgrade when you need more</p>
					</div>

					<div className="gap-6 grid grid-cols-1 lg:grid-cols-3">
						{/* Free */}
						<div className={`rounded-3xl p-8 ${cardBg} shadow-sm border ${ruleColor}`}>
							<p className="mb-3 font-bold text-text_secondary_color text-xs uppercase tracking-widest">
								Free plan
							</p>
							<p className="mb-1 font-extrabold text-4xl">$0</p>
							<p className="mb-8 text-text_secondary_color text-sm">Forever free</p>
							<Button
								buttonType="default"
								onClick={() => navigate(ROUTES.AUTH)}
								classNames="w-full !justify-center mb-8"
							>
								Get started
							</Button>
							<div className={`w-full h-px ${divider} mb-6`} />
							<ul className="space-y-3 text-text_secondary_color text-sm">
								{[
									{ icon: FinishedBooksIcon, text: '1 free book conversion' },
									{ icon: PublicLibraryIcon, text: 'Full access to 5,000+ library books' },
									{ icon: VocabularyIcon, text: 'Unlimited vocabulary saving' },
									{ icon: ProgressIcon, text: 'Reading progress tracking' },
									{ icon: CurrentlyReadingIcon, text: 'Read in browser + download EPUB' },
								].map(({ icon: Icon, text }) => (
									<li key={text} className="flex items-center gap-3">
										<Icon classNames="size-4 text-royal_lilac flex-none" />
										{text}
									</li>
								))}
							</ul>
						</div>

						{/* Pro */}
						<div className="relative bg-royal_lilac shadow-xl p-8 rounded-3xl">
							<span className="-top-3.5 left-1/2 absolute bg-white shadow-sm px-4 py-1 rounded-full font-bold text-royal_lilac text-xs -translate-x-1/2 whitespace-nowrap">
								Most popular
							</span>
							<p className="mb-3 font-bold text-white/60 text-xs uppercase tracking-widest">
								Pro plan
							</p>
							<p className="mb-1 font-extrabold text-white text-4xl">$9</p>
							<p className="mb-8 text-white/60 text-sm">per month</p>
							<Button
								buttonType="neutral"
								onClick={() => navigate(ROUTES.UPGRADE_TO_PRO)}
								classNames="w-full !justify-center mb-8 !bg-white !text-royal_lilac"
							>
								Upgrade to Pro
							</Button>
							<div className="bg-white/20 mb-6 w-full h-px" />
							<ul className="space-y-3 text-white/80 text-sm">
								{[
									{ icon: MagicIcon, text: 'Unlimited book conversions' },
									{ icon: ProgressIcon, text: 'All 6 CEFR levels' },
									{ icon: PublicLibraryIcon, text: 'Full access to 5,000+ library books' },
									{ icon: VocabularyIcon, text: 'Unlimited vocabulary saving' },
									{ icon: CurrentlyReadingIcon, text: 'Priority processing queue' },
								].map(({ icon: Icon, text }) => (
									<li key={text} className="flex items-center gap-3">
										<Icon classNames="size-4 text-white flex-none" />
										{text}
									</li>
								))}
							</ul>
						</div>

						{/* Credits */}
						<div className={`rounded-3xl p-8 ${cardBg} shadow-sm border ${ruleColor}`}>
							<p className="mb-3 font-bold text-text_secondary_color text-xs uppercase tracking-widest">
								Pay as you go
							</p>
							<p className="mb-1 font-extrabold text-4xl">Credits</p>
							<p className="mb-8 text-text_secondary_color text-sm">Buy only what you need</p>
							<Button
								buttonType="default"
								onClick={() => navigate(ROUTES.BUY_CREDITS)}
								classNames="w-full !justify-center mb-8"
							>
								Buy credits
							</Button>
							<div className={`w-full h-px ${divider} mb-6`} />
							<ul className="space-y-3 text-text_secondary_color text-sm">
								{[
									{ icon: FinishedBooksIcon, text: '1 credit = 1 book conversion' },
									{ icon: MagicIcon, text: 'No subscription required' },
									{ icon: PublicLibraryIcon, text: 'Full access to 5,000+ library books' },
									{ icon: VocabularyIcon, text: 'Unlimited vocabulary saving' },
									{ icon: ProgressIcon, text: 'Credits never expire' },
								].map(({ icon: Icon, text }) => (
									<li key={text} className="flex items-center gap-3">
										<Icon classNames="size-4 text-royal_lilac flex-none" />
										{text}
									</li>
								))}
							</ul>
						</div>
					</div>
				</div>
			</section>
		</div>
	)
}

export default Home
