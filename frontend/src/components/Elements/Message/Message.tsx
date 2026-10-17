import * as React from 'react'
import * as Toast from '@radix-ui/react-toast'

const Message = () => {
	const [open, setOpen] = React.useState(false)
	const timerRef = React.useRef(0)

	React.useEffect(() => {
		return () => clearTimeout(timerRef.current)
	}, [])

	return (
		<Toast.Provider swipeDirection="right">
			<Toast.Root className="ToastRoot" open={open} onOpenChange={setOpen}>
				<Toast.Title className="ToastTitle">Scheduled: Catch up</Toast.Title>
				<Toast.Description asChild></Toast.Description>
				<Toast.Action className="ToastAction" asChild altText="Goto schedule to undo">
					<button className="Button small green">Undo</button>
				</Toast.Action>
			</Toast.Root>
			<Toast.Viewport className="ToastViewport" />
		</Toast.Provider>
	)
}

export default Message
