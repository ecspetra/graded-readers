import { useId } from 'react'

const FavoritesIcon = ({ classNames = '', isFilledIcon = false }) => {
	const gradientId = useId()

	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={24}
			height={24}
			viewBox="0 0 24 24"
			style={{ '--gradient': `url(#${gradientId})` } as React.CSSProperties}
			className={`gradient-icon ${isFilledIcon ? 'gradient-icon--filled' : ''} ${classNames}`}
		>
			<defs>
				<linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0">
					<stop offset="0%" stopColor="rgb(var(--color-light-blue))" />
					<stop offset="40%" stopColor="rgb(var(--color-royal-lilac))" />
					<stop offset="100%" stopColor="rgb(var(--color-sunset-glow))" />
				</linearGradient>
			</defs>
			<path
				fill="none"
				stroke="currentColor"
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
				d="M12 7.694C10 3 3 3.5 3 9.5s9 11 9 11 9-5 9-11-7-6.5-9-1.806Z"
				className="icon-outline"
			/>
			<path
				fill="none"
				stroke="currentColor"
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
				d="M12 7.694C10 3 3 3.5 3 9.5s9 11 9 11 9-5 9-11-7-6.5-9-1.806Z"
				className="gradient"
			/>
		</svg>
	)
}

export default FavoritesIcon
