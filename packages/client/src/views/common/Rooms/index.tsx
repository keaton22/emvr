import { useRef, MouseEvent, useEffect } from 'react'
import { RoomRequestDefinition } from '@definitions/webSocketsApi/message'
import { defaultRoomDefinition, RoomDefinition, defaultRoomOptions, RoomDefinitionKey } from '@definitions/rooms/room'
import { Socket } from 'socket.io-client'
import { Outlet, Link } from 'react-router-dom'

interface Props {
	webSocket: Socket | null
}

export default function RoomHomePage(props: Props) {
	let isInitialRender = useRef(true)

	function handleClick(roomNumber: number) {
		let currentRoomNumber = Number(roomNumber)
		const roomWebSocketMessage: RoomRequestDefinition = {
			sender: 'USER',
			recipient: 'SERVER',
			action: 'REQUEST',
			payload: {
				...defaultRoomDefinition,
				isConnected: true,
				room: currentRoomNumber,
			} as RoomDefinition,
		}
		props.webSocket?.emit(RoomDefinitionKey, roomWebSocketMessage)
		console.log(`Requested to join Room ${currentRoomNumber}`)
	}

	useEffect(() => {})

	props.webSocket?.on('message', (message: string) => {
		console.log(`Received socket message: ${message}`)
		// On this message, find which room was joined and deactivate that room
	})

	// * Do we want to send them to a hard-coded room or a dynamic setup?
	return (
		<div>
			<h1>Hi, I am your room page! ⭐</h1>
			{/* on click, send a websocket message to request to join a room */}
			<button
				onClick={(event: MouseEvent<HTMLButtonElement>) => handleClick(defaultRoomOptions[0])}
				value={defaultRoomOptions[0]}
			>
				<Link to="/room_one">Click me to join room 1!</Link>
			</button>
			<button
				onClick={(event: MouseEvent<HTMLButtonElement>) => handleClick(defaultRoomOptions[1])}
				value={defaultRoomOptions[1]}
			>
				<Link to="/room_one">Click me to join room 2!</Link>
			</button>
			<button
				onClick={(event: MouseEvent<HTMLButtonElement>) => handleClick(defaultRoomOptions[2])}
				value={defaultRoomOptions[2]}
			>
				<Link to="/room_one">Click me to join room 3!</Link>
			</button>
			<button
				onClick={(event: MouseEvent<HTMLButtonElement>) => handleClick(defaultRoomOptions[3])}
				value={defaultRoomOptions[3]}
			>
				<Link to="/room_one">Click me to join room 4!</Link>
			</button>

			{/* {isClicked ? <Redirect webSocket={props.webSocket} /> : null} */}
		</div>
	)
}
