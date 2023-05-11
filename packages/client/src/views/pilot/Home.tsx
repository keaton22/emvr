import { useRef, useEffect } from 'react'
import { Socket } from 'socket.io-client'
import AudioControlPanel from './AudioControlPanel'
import { useParams } from 'react-router-dom'
import { RoomActionKey } from '@definitions/rooms/room'
import HapticControlPanel from './HapticControlPanel'
import VisualControlPanel from './VisualControlPanel'
import SpeedSlider from './SpeedSlider'
import { useTimeout } from 'usehooks-ts'
import PauseButton from './PauseButton'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	let isInitialRender = useRef(true)
	const { id } = useParams()

	useTimeout(() => {
		props.webSocket?.emit(RoomActionKey, 'JOIN', 'PILOT', id)
	}, 500)

	useEffect(() => {
		window.onpopstate = () => {
			props.webSocket?.emit(RoomActionKey, 'DISCONNECT', 'PILOT', id)
		}
	})

	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<PauseButton
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
				roomId={id}
			/>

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
