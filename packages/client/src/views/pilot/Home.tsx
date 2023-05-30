import { useRef, useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import AudioControlPanel from './AudioControlPanel'
import { useParams } from 'react-router-dom'
import HapticControlPanel from './HapticControlPanel'
import VisualControlPanel from './VisualControlPanel'
import SpeedSlider from './SpeedSlider'
import { updateConnection, useBackButton } from '~/utils'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	let isInitialRender = useRef(true)

	useTimeout(() => {
		props.webSocket?.emit(RoomActionKey, 'JOIN', 'PILOT', id)
	}, 500)
	const { roomId } = useParams()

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
