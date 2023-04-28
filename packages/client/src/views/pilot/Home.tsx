import { useRef } from 'react'
import { Socket } from 'socket.io-client'
import HapticControlPanel from './HapticControlPanel'
import VisualControlPanel from './VisualControlPanel'
import SpeedSlider from './SpeedSlider'
import PauseButton from "./PauseButton";

interface Props {
	webSocket: Socket | null
	room: string | null
}

export default function Home(props: Props) {
	const { webSocket, room } = props
	let isInitialRender = useRef(true)

	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<PauseButton
				isInitialRender={isInitialRender}
				webSocket={webSocket}
				room={room}
			/>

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
