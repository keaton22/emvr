import { useRef } from 'react'
import { Socket } from 'socket.io-client'
import HapticControlPanel from './HapticControlPanel'
import VisualControlPanel from './VisualControlPanel'
import MasterSpeedSlider from './MasterSpeedSlider'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	let isInitialRender = useRef(true)

	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<MasterSpeedSlider
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
			/>
			<HapticControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
			/>
			<VisualControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
			/>
		</div>
	)
}
