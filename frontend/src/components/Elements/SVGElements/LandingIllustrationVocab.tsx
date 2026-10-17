import { useThemeContext } from '../../../context/ThemeContext'

const LandingIllustrationVocab = ({ classNames = '' }) => {
	const { isLightTheme } = useThemeContext()
	const cardFill = isLightTheme ? '#FFFFFF' : '#2C2A40'
	const pageFill = isLightTheme ? '#FDFBFF' : '#27253A'
	const lineFill = isLightTheme ? 'rgba(80,60,120,0.13)' : 'rgba(200,180,240,0.18)'
	const wordFill = isLightTheme ? 'rgb(28,22,50)' : 'rgb(225,218,245)'
	const cardBorder = isLightTheme ? 'rgba(151,118,189,0.14)' : 'rgba(151,118,189,0.2)'

	return (
		<svg
			viewBox="0 0 460 390"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className={classNames}
		>
			<defs>
				<radialGradient id="iv-bg" cx="50%" cy="58%" r="50%">
					<stop offset="0%" stopColor="rgba(255,136,88,0.08)" />
					<stop offset="55%" stopColor="rgba(151,118,189,0.07)" />
					<stop offset="100%" stopColor="rgba(151,118,189,0)" />
				</radialGradient>
				<filter id="iv-card-shadow" x="-15%" y="-15%" width="130%" height="140%">
					<feDropShadow dx="0" dy="5" stdDeviation="10" floodColor="rgba(100,80,150,0.14)" />
				</filter>
				<filter id="iv-book-shadow" x="-20%" y="-15%" width="140%" height="135%">
					<feDropShadow dx="0" dy="6" stdDeviation="14" floodColor="rgba(100,80,150,0.18)" />
				</filter>
			</defs>

			{/* Background */}
			<ellipse cx="230" cy="218" rx="205" ry="182" fill="url(#iv-bg)" />

			{/* ── Vocabulary cards ── */}

			{/* Card 1: "eloquent" — left, tilted left */}
			<g transform="translate(52,112) rotate(-7,75,32)">
				<rect
					width="152"
					height="66"
					rx="12"
					fill={cardFill}
					stroke={cardBorder}
					strokeWidth="1"
					filter="url(#iv-card-shadow)"
				/>
				<rect width="4" height="66" rx="2" fill="rgb(151,118,189)" />
				<text
					x="18"
					y="24"
					fontSize="13"
					fontWeight="700"
					fontFamily="system-ui,sans-serif"
					fill={wordFill}
				>
					eloquent
				</text>
				<rect x="18" y="31" width="24" height="13" rx="6.5" fill="rgba(151,118,189,0.18)" />
				<text
					x="30"
					y="41.5"
					textAnchor="middle"
					fontSize="8.5"
					fontWeight="600"
					fontFamily="system-ui,sans-serif"
					fill="rgb(118,88,168)"
				>
					adj
				</text>
				<rect x="18" y="51" width="116" height="4" rx="2" fill={lineFill} />
			</g>

			{/* Card 2: "vivid" — right, tilted right */}
			<g transform="translate(256,62) rotate(6,75,32)">
				<rect
					width="152"
					height="66"
					rx="12"
					fill={cardFill}
					stroke={cardBorder}
					strokeWidth="1"
					filter="url(#iv-card-shadow)"
				/>
				<rect width="4" height="66" rx="2" fill="rgb(255,136,88)" />
				<text
					x="18"
					y="24"
					fontSize="13"
					fontWeight="700"
					fontFamily="system-ui,sans-serif"
					fill={wordFill}
				>
					vivid
				</text>
				<rect x="18" y="31" width="24" height="13" rx="6.5" fill="rgba(255,136,88,0.2)" />
				<text
					x="30"
					y="41.5"
					textAnchor="middle"
					fontSize="8.5"
					fontWeight="600"
					fontFamily="system-ui,sans-serif"
					fill="rgb(200,100,45)"
				>
					adj
				</text>
				<rect x="18" y="51" width="102" height="4" rx="2" fill={lineFill} />
			</g>

			{/* Card 3: "serene" — center, slight tilt */}
			<g transform="translate(154,200) rotate(-3,75,32)">
				<rect
					width="152"
					height="66"
					rx="12"
					fill={cardFill}
					stroke={cardBorder}
					strokeWidth="1"
					filter="url(#iv-card-shadow)"
				/>
				<rect width="4" height="66" rx="2" fill="rgb(151,118,189)" />
				<text
					x="18"
					y="24"
					fontSize="13"
					fontWeight="700"
					fontFamily="system-ui,sans-serif"
					fill={wordFill}
				>
					serene
				</text>
				<rect x="18" y="31" width="24" height="13" rx="6.5" fill="rgba(151,118,189,0.18)" />
				<text
					x="30"
					y="41.5"
					textAnchor="middle"
					fontSize="8.5"
					fontWeight="600"
					fontFamily="system-ui,sans-serif"
					fill="rgb(118,88,168)"
				>
					adj
				</text>
				<rect x="18" y="51" width="110" height="4" rx="2" fill={lineFill} />
			</g>

			{/* ── Dashed lines from cards to book ── */}
			<path
				d="M128,185 Q145,250 175,292"
				stroke="rgba(151,118,189,0.13)"
				strokeWidth="1.5"
				strokeDasharray="3 5"
			/>
			<path
				d="M332,132 Q310,220 290,292"
				stroke="rgba(255,136,88,0.1)"
				strokeWidth="1.5"
				strokeDasharray="3 5"
			/>

			{/* ── Open book at bottom ── */}
			<rect
				x="90"
				y="290"
				width="140"
				height="86"
				rx="7"
				fill={pageFill}
				filter="url(#iv-book-shadow)"
			/>
			<rect
				x="233"
				y="290"
				width="140"
				height="86"
				rx="7"
				fill={pageFill}
				filter="url(#iv-book-shadow)"
			/>

			{/* Spine */}
			<rect x="216" y="290" width="27" height="86" rx="3" fill="rgba(151,118,189,0.07)" />

			{/* Cover edges */}
			<rect x="90" y="365" width="140" height="10" rx="3" fill="rgba(100,75,155,0.12)" />
			<rect x="233" y="365" width="140" height="10" rx="3" fill="rgba(151,118,189,0.09)" />

			{/* Left page lines */}
			<rect x="102" y="306" width="116" height="4.5" rx="2.25" fill={lineFill} />
			<rect x="102" y="316" width="96" height="4.5" rx="2.25" fill={lineFill} />
			<rect x="102" y="326" width="116" height="4.5" rx="2.25" fill={lineFill} />
			<rect x="102" y="336" width="80" height="4.5" rx="2.25" fill={lineFill} />
			<rect x="102" y="346" width="116" height="4.5" rx="2.25" fill={lineFill} />
			<rect x="102" y="356" width="65" height="4.5" rx="2.25" fill={lineFill} />

			{/* Right page lines + highlight */}
			<rect x="245" y="306" width="116" height="4.5" rx="2.25" fill={lineFill} />
			<rect x="245" y="316" width="92" height="4.5" rx="2.25" fill={lineFill} />
			<rect x="245" y="326" width="116" height="4.5" rx="2.25" fill={lineFill} />
			<rect x="245" y="336" width="116" height="4.5" rx="2.25" fill={lineFill} />
			<rect x="245" y="336" width="46" height="4.5" rx="2.25" fill="rgba(151,118,189,0.38)" />
			<rect x="245" y="346" width="100" height="4.5" rx="2.25" fill={lineFill} />
			<rect x="245" y="356" width="116" height="4.5" rx="2.25" fill={lineFill} />

			{/* ── Decorative elements ── */}

			{/* 4-point mini stars */}
			<path d="M50,130 Q51.5,136 57,130 Q51.5,124 50,130 Z" fill="rgba(255,136,88,0.4)" />
			<path d="M405,84 Q406.5,90 412,84 Q406.5,78 405,84 Z" fill="rgba(151,118,189,0.45)" />
			<path d="M416,262 Q417.5,268 423,262 Q417.5,256 416,262 Z" fill="rgba(255,136,88,0.35)" />
			<path d="M36,270 Q37.5,276 43,270 Q37.5,264 36,270 Z" fill="rgba(151,118,189,0.38)" />
			<path d="M230,36 Q231.5,42 237,36 Q231.5,30 230,36 Z" fill="rgba(255,136,88,0.35)" />

			{/* Dots */}
			<circle cx="38" cy="180" r="7" fill="rgba(151,118,189,0.14)" />
			<circle cx="422" cy="194" r="10" fill="rgba(255,136,88,0.1)" />
			<circle cx="48" cy="348" r="12" fill="rgba(151,118,189,0.07)" />
			<circle cx="416" cy="338" r="7" fill="rgba(255,136,88,0.09)" />
			<circle cx="172" cy="50" r="5" fill="rgba(151,118,189,0.2)" />
			<circle cx="292" cy="38" r="4" fill="rgba(255,136,88,0.18)" />

			{/* AI sparkle above book center */}
			<circle cx="230" cy="276" r="13" fill="rgba(255,136,88,0.1)" />
			<path
				d="M230,266 Q231.8,273.2 239,276 Q231.8,278.8 230,286 Q228.2,278.8 221,276 Q228.2,273.2 230,266 Z"
				fill="rgb(255,136,88)"
				opacity="0.85"
			/>
		</svg>
	)
}

export default LandingIllustrationVocab
