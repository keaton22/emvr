import { useRef } from 'react'
import { Socket } from 'socket.io-client'
import HapticControlPanel from './HapticControlPanel'
import VisualControlPanel from './VisualControlPanel'
import SpeedSlider from './SpeedSlider'

interface Props {
	webSocket: Socket | null
	room: number | null
}

export default function Home(props: Props) {
	const { webSocket, room } = props
	let isInitialRender = useRef(true)

	// On refresh needs to go back out to room page
	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<SpeedSlider
				isInitialRender={isInitialRender}
				webSocket={webSocket}
				room={room}
			/>
			<HapticControlPanel
				isInitialRender={isInitialRender}
				webSocket={webSocket}
				room={room}
			/>
			<VisualControlPanel
				isInitialRender={isInitialRender}
				webSocket={webSocket}
				room={room}
			/>
		</div>
	)
}
