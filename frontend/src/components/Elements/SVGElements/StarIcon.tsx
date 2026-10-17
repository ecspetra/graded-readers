const StarIcon = ({
	gradientColorOne = 'rgb(var(--color-light-blue))',
	gradientColorTwo = 'rgb(var(--color-royal-lilac))',
	gradientColorThree = 'rgb(var(--color-sunset-glow))',
	classNames = '',
}) => {
	const gradientId = 'starGradient'

	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={24}
			height={24}
			viewBox="0 0 24 24"
			fill="none"
			className={classNames}
		>
			<defs>
				<linearGradient
					id={gradientId}
					x1="0"
					y1="24"
					x2="24"
					y2="0"
					gradientUnits="userSpaceOnUse"
				>
					<stop offset="0%" stopColor={gradientColorOne} />
					<stop offset="20%" stopColor={gradientColorTwo} />
					<stop offset="100%" stopColor={gradientColorThree} />
				</linearGradient>
			</defs>

			<path
				fill={`url(#${gradientId})`}
				d="M9.346 5.376C10.458 2.368 11.015.865 12 .865s1.542 1.503 2.654 4.51l.621 1.678c.222.6.333.9.552 1.12s.52.33 1.12.552l1.677.62c3.008 1.113 4.511 1.67 4.511 2.655s-1.503 1.542-4.51 2.654l-1.678.621c-.6.222-.9.333-1.12.552s-.33.52-.552 1.12l-.62 1.677c-1.113 3.007-1.67 4.511-2.655 4.511s-1.542-1.503-2.654-4.51l-.62-1.678c-.223-.6-.334-.9-.553-1.12s-.52-.33-1.12-.552l-1.677-.62C2.368 13.541.865 12.984.865 12s1.503-1.542 4.51-2.655l1.678-.62c.6-.222.9-.333 1.12-.553s.33-.519.552-1.12l.62-1.676Z"
			/>
		</svg>
	)
}

export default StarIcon
