import { useEffect, useEffectEvent } from 'react'

const isEditableTarget = (target: EventTarget | null) =>
	target instanceof HTMLElement &&
	(target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

export const useKeyDown = (
	handler: (event: KeyboardEvent) => void,
	{ enabled = true, ignoreEditable = true }: { enabled?: boolean; ignoreEditable?: boolean } = {},
) => {
	const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
		if (ignoreEditable && isEditableTarget(event.target)) return
		handler(event)
	})

	useEffect(() => {
		if (!enabled) return
		const listener = (event: KeyboardEvent) => onKeyDown(event)
		window.addEventListener('keydown', listener)
		return () => window.removeEventListener('keydown', listener)
	}, [enabled])
}
