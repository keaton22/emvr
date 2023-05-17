import { useRef, useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import AudioControlPanel from './AudioControlPanel'
import { useParams } from 'react-router-dom'
import { RoomActionKey } from '@definitions/rooms/room'
import HapticControlPanel from './HapticControlPanel'
import VisualControlPanel from './VisualControlPanel'
import SpeedSlider from './SpeedSlider'
import { useTimeout } from 'usehooks-ts'
import { defaultPauseDefinition, PauseDefinitionKey } from '@definitions/stimuli/pause'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	let isInitialRender = useRef(true)
	const { id } = useParams()
    // save the pause in a state variable that gets passed down to each component
	const [isPaused, setIsPaused] = useState(defaultPauseDefinition.isPaused)

	//  send a webSocket message to pause the stimuli in the current room
	useEffect(() => {
		if (!isInitialRender.current) {
			props.webSocket?.emit(PauseDefinitionKey, isPaused, id)
		} else {
			isInitialRender.current = false
		}
	}, [isPaused])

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
			<VisualControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
				roomId={id}
                isPaused={isPaused}
			/>
			<AudioControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
				roomId={id}
                isPaused={isPaused}
			/>
			<HapticControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
				roomId={id}
                isPaused={isPaused}
			/>
			<SpeedSlider
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
				roomId={id}
                isPaused={isPaused}
			/>
			{/* placeholder for pause button component */}
			<button onClick={() => setIsPaused((e) => !e)}>{isPaused ? 'unpause' : 'pause'}</button>
		</div>
	)
}
