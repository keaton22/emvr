import { useRef } from 'react'
import { Socket } from 'socket.io-client'
import { useParams } from 'react-router-dom'
import HapticControlPanel from './HapticControlPanel'
import VisualControlPanel from './VisualControlPanel'
import SpeedSlider from './SpeedSlider'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	let isInitialRender = useRef(true)
    const { id } = useParams()

	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<SpeedSlider
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
                roomId={id}
			/>
			<HapticControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
                roomId={id}
			/>
			<VisualControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
                roomId={id}
			/>
		</div>
	)
}
