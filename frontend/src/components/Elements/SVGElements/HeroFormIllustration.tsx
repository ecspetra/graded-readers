interface Props {
	classNames?: string
}

const HeroFormIllustration = ({ classNames = '' }: Props) => {
	const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
	const buttonW = 73
	const buttonGap = 8
	const startX = 24

	return (
		<svg
			width="540"
			height="420"
			viewBox="0 0 540 420"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className={classNames}
		>
			{/* drop shadow */}
			<rect x="18" y="18" width="516" height="610" rx="24" fill="rgba(151,118,189,0.07)" />

			{/* card */}
			<rect x="10" y="10" width="516" height="610" rx="24" fill="white" />
			<rect
				x="10"
				y="10"
				width="516"
				height="610"
				rx="24"
				stroke="rgba(151,118,189,0.14)"
				strokeWidth="1"
			/>

			{/* ── HEADER ── */}
			{/* icon bg */}
			<rect x="28" y="28" width="44" height="44" rx="14" fill="rgba(151,118,189,0.12)" />
			{/* magic / sparkle icon */}
			<path
				d="M50 35 L52.2 42.8 L60 45 L52.2 47.2 L50 55 L47.8 47.2 L40 45 L47.8 42.8 Z"
				fill="rgb(151,118,189)"
			/>
			<circle cx="57" cy="37" r="2" fill="rgba(151,118,189,0.5)" />
			<circle cx="43" cy="55" r="1.5" fill="rgba(151,118,189,0.4)" />

			{/* title */}
			<text
				x="84"
				y="47"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontWeight="700"
				fontSize="17"
				fill="#06060F"
			>
				Book Transformer
			</text>
			<text
				x="84"
				y="64"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontWeight="400"
				fontSize="12.5"
				fill="#8F91AE"
			>
				Upload a book and convert it to your target language level
			</text>

			{/* divider */}
			<line x1="28" y1="88" x2="508" y2="88" stroke="rgba(151,118,189,0.1)" strokeWidth="1" />

			{/* ── UPLOAD AREA ── */}
			<rect
				x="28"
				y="100"
				width="480"
				height="156"
				rx="16"
				fill="rgba(151,118,189,0.025)"
				stroke="rgba(151,118,189,0.28)"
				strokeWidth="1.5"
				strokeDasharray="6 4"
			/>
			{/* book/file icon box */}
			<rect x="244" y="116" width="48" height="48" rx="14" fill="rgba(151,118,189,0.12)" />
			{/* book shape */}
			<rect x="255" y="125" width="26" height="30" rx="3" fill="rgb(151,118,189)" opacity="0.7" />
			<rect x="255" y="125" width="12" height="30" rx="3" fill="rgb(151,118,189)" />
			<line x1="267" y1="125" x2="267" y2="155" stroke="white" strokeWidth="1.5" />
			<line x1="260" y1="131" x2="266" y2="131" stroke="white" strokeWidth="1.2" opacity="0.6" />
			<line x1="260" y1="136" x2="266" y2="136" stroke="white" strokeWidth="1.2" opacity="0.6" />
			<line x1="260" y1="141" x2="266" y2="141" stroke="white" strokeWidth="1.2" opacity="0.6" />

			{/* upload texts */}
			<text
				x="268"
				y="184"
				textAnchor="middle"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontWeight="700"
				fontSize="15"
				fill="#06060F"
			>
				Drag &amp; drop your book here
			</text>
			<text
				x="268"
				y="202"
				textAnchor="middle"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontSize="12.5"
				fill="#8F91AE"
			>
				or click to browse local files
			</text>

			{/* EPUB badge row */}
			<text
				x="186"
				y="228"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontSize="12"
				fill="#8F91AE"
			>
				Support for
			</text>
			<rect
				x="263"
				y="216"
				width="54"
				height="22"
				rx="6"
				fill="white"
				stroke="#E0DCF0"
				strokeWidth="1"
			/>
			{/* small file icon */}
			<path
				d="M270 221 L270 232 L278 232 L278 224 L275 221 Z"
				stroke="#8F91AE"
				strokeWidth="1"
				fill="none"
			/>
			<path d="M275 221 L275 224 L278 224" stroke="#8F91AE" strokeWidth="1" fill="none" />
			<text
				x="288"
				y="231"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontWeight="600"
				fontSize="11.5"
				fill="#2D2D40"
			>
				EPUB
			</text>
			<text
				x="322"
				y="228"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontSize="12"
				fill="#8F91AE"
			>
				files up to 10MB
			</text>

			{/* ── LANGUAGE DROPDOWNS ── */}
			{/* Source Language */}
			<text
				x="28"
				y="278"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontSize="12.5"
				fill="#8F91AE"
			>
				Source Language
			</text>
			<rect
				x="28"
				y="286"
				width="232"
				height="42"
				rx="12"
				fill="white"
				stroke="#E0DCF0"
				strokeWidth="1"
			/>
			{/* chevron */}
			<path
				d="M244 303 L250 310 L256 303"
				stroke="#8F91AE"
				strokeWidth="1.5"
				strokeLinecap="round"
				fill="none"
			/>

			{/* Target Language */}
			<text
				x="280"
				y="278"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontSize="12.5"
				fill="#8F91AE"
			>
				Target Language
			</text>
			<rect
				x="280"
				y="286"
				width="228"
				height="42"
				rx="12"
				fill="white"
				stroke="#E0DCF0"
				strokeWidth="1"
			/>
			{/* chevron */}
			<path
				d="M492 303 L498 310 L504 303"
				stroke="#8F91AE"
				strokeWidth="1.5"
				strokeLinecap="round"
				fill="none"
			/>

			{/* ── LEVEL SELECTOR ── */}
			<text
				x="28"
				y="352"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontSize="12.5"
				fill="#8F91AE"
			>
				Target Proficiency Level (CEFR)
			</text>
			{/* "Beginner A1" pill */}
			<rect x="404" y="340" width="100" height="22" rx="11" fill="rgba(151,118,189,0.12)" />
			<text
				x="454"
				y="355"
				textAnchor="middle"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontWeight="600"
				fontSize="11.5"
				fill="rgb(151,118,189)"
			>
				Beginner A1
			</text>

			{/* Level buttons */}
			{levels.map((level, i) => {
				const x = startX + i * (buttonW + buttonGap)
				const isSelected = level === 'A1'
				const isDimmed = level === 'B2'
				return (
					<g key={level}>
						<rect
							x={x}
							y="364"
							width={buttonW}
							height="40"
							rx="10"
							fill={isSelected ? '#06060F' : 'white'}
							stroke={isSelected ? 'none' : '#E0DCF0'}
							strokeWidth="1"
						/>
						<text
							x={x + buttonW / 2}
							y="389"
							textAnchor="middle"
							fontFamily="system-ui, -apple-system, sans-serif"
							fontWeight={isSelected ? '700' : '600'}
							fontSize="14"
							fill={isSelected ? 'white' : isDimmed ? '#C5C6D0' : '#2D2D40'}
						>
							{level}
						</text>
					</g>
				)
			})}

			{/* ── CONVERT BUTTON (partially cut off) ── */}
			<rect x="152" y="420" width="232" height="52" rx="26" fill="rgb(151,118,189)" />
			<text
				x="268"
				y="451"
				textAnchor="middle"
				fontFamily="system-ui, -apple-system, sans-serif"
				fontWeight="600"
				fontSize="15.5"
				fill="white"
			>
				Convert book
			</text>
		</svg>
	)
}

export default HeroFormIllustration
