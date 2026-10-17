interface LogoAnimatedIconProps {
	classNames?: string
}

const LogoAnimatedIcon: React.FC<LogoAnimatedIconProps> = ({ classNames = '' }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={64}
		height={69}
		viewBox="0 0 64 69"
		className={classNames}
	>
		<defs>
			<radialGradient id="a" cx={52} cy={35} r={36} gradientUnits="userSpaceOnUse">
				<animate
					attributeName="cx"
					calcMode="spline"
					dur="5s"
					keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
					repeatCount="indefinite"
					values="52;32;12;32;52"
				/>
				<animate
					attributeName="cy"
					calcMode="spline"
					dur="5s"
					keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
					repeatCount="indefinite"
					values="35;55;35;15;35"
				/>
				<stop offset="0%">
					<animate
						attributeName="stop-color"
						dur="5s"
						repeatCount="indefinite"
						values="#FF8858;#7BDDDD;#A873E4;#553E83;#FF8858"
					/>
				</stop>
				<stop offset="100%">
					<animate
						attributeName="stop-color"
						dur="5s"
						repeatCount="indefinite"
						values="#553E83;#FF8858;#7BDDDD;#A873E4;#553E83"
					/>
				</stop>
			</radialGradient>
			<radialGradient id="e" cx={58} cy={33} r={22} gradientUnits="userSpaceOnUse">
				<animate
					attributeName="cx"
					calcMode="spline"
					dur="5s"
					keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
					repeatCount="indefinite"
					values="58;48;38;48;58"
				/>
				<animate
					attributeName="cy"
					calcMode="spline"
					dur="5s"
					keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
					repeatCount="indefinite"
					values="33;49;33;18;33"
				/>
				<stop offset="0%">
					<animate
						attributeName="stop-color"
						dur="5s"
						repeatCount="indefinite"
						values="#FF8858;#7BDDDD;#A873E4;#553E83;#FF8858"
					/>
				</stop>
				<stop offset="100%">
					<animate
						attributeName="stop-color"
						dur="5s"
						repeatCount="indefinite"
						values="#553E83;#FF8858;#7BDDDD;#A873E4;#553E83"
					/>
				</stop>
			</radialGradient>
			<linearGradient
				id="c"
				x1={31.719}
				x2={45.633}
				y1={55}
				y2={51.804}
				gradientUnits="userSpaceOnUse"
			>
				<stop stopColor="#F5F8FF" />
				<stop offset={1} stopColor="#F5F8FF" stopOpacity={0} />
			</linearGradient>
			<linearGradient
				id="d"
				x1={47.407}
				x2={32.076}
				y1={38.859}
				y2={39.939}
				gradientUnits="userSpaceOnUse"
			>
				<stop stopColor="#F5F8FF" />
				<stop offset={1} stopColor="#F6E7FF" />
			</linearGradient>
			<filter
				id="b"
				width={46}
				height={63}
				x={18}
				y={6}
				colorInterpolationFilters="sRGB"
				filterUnits="userSpaceOnUse"
			>
				<feFlood floodOpacity={0} result="BackgroundImageFix" />
				<feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
				<feGaussianBlur result="effect1_foregroundBlur" stdDeviation={7} />
			</filter>
		</defs>
		<path
			fill="url(#a)"
			d="M0 12a6 6 0 0 1 6-6h52a6 6 0 0 1 6 6v43a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V12Z"
		/>
		<path fill="url(#a)" d="M38 58a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" />
		<g filter="url(#b)">
			<path
				fill="url(#c)"
				d="M50 24.91A4.909 4.909 0 0 0 45.09 20C37.862 20 32 25.861 32 33.09V55h18V24.91Z"
			/>
		</g>
		<path fill="url(#d)" d="M64 6a6 6 0 0 0-6-6H48c-8.837 0-16 7.163-16 16v39h32V6Z" />
		<path
			fill="url(#e)"
			d="M46 20a2 2 0 0 1 2-2h8a2 2 0 1 1 0 4h-8a2 2 0 0 1-2-2ZM38 29a2 2 0 0 1 2-2h16a2 2 0 1 1 0 4H40a2 2 0 0 1-2-2ZM38 38a2 2 0 0 1 2-2h16a2 2 0 1 1 0 4H40a2 2 0 0 1-2-2ZM38 47a2 2 0 0 1 2-2h8a2 2 0 1 1 0 4h-8a2 2 0 0 1-2-2Z"
		/>
		<path
			fill="#F5F8FF"
			d="M6 20a2 2 0 0 1 2-2h8a2 2 0 1 1 0 4H8a2 2 0 0 1-2-2ZM14 47a2 2 0 0 1 2-2h8a2 2 0 1 1 0 4h-8a2 2 0 0 1-2-2ZM6 29a2 2 0 0 1 2-2h16a2 2 0 1 1 0 4H8a2 2 0 0 1-2-2ZM6 38a2 2 0 0 1 2-2h16a2 2 0 1 1 0 4H8a2 2 0 0 1-2-2Z"
		/>
	</svg>
)

export default LogoAnimatedIcon
