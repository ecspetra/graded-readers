import React from 'react'

interface DecorativeBarProps {
	heightClassNames: string
}

const DecorativeBar: React.FC<DecorativeBarProps> = ({ heightClassNames }) => (
	<span
		className={`top-1/2 left-0 absolute bg-gradient-to-b from-[rgba(var(--color-blush-pink),1)] to-[rgba(var(--color-royal-lilac),1)] rounded-full w-1 -translate-y-1/2 ${heightClassNames}`}
	/>
)

export default DecorativeBar
