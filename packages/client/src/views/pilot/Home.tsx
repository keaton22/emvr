import { useRef } from 'react'
import { Socket } from 'socket.io-client'
import AudioControlPanel from './AudioControlPanel'
import { useParams } from 'react-router-dom'
import { joinEvent } from '@definitions/rooms/room'
import HapticControlPanel from './HapticControlPanel'
import VisualControlPanel from './VisualControlPanel'
import SpeedSlider from './SpeedSlider'
import { useInterval, useTimeout } from 'usehooks-ts'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	let isInitialRender = useRef(true)
	const { id } = useParams()

	useTimeout(() => {
		props.webSocket?.emit(joinEvent, 'PILOT', id, (cb: object) => {
			console.log(cb)
		})
	}, 500)

	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<VisualControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
				roomId={id}
			/>
			<AudioControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
				roomId={id}
			/>
			<HapticControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
				roomId={id}
			/>
			<SpeedSlider
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
				roomId={id}
			/>
		</div>
	)
}
