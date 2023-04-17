import { useRef, MouseEvent, useEffect } from 'react'
import { RoomRequestDefinition } from '@definitions/webSocketsApi/message'
import { defaultRoomDefinition, RoomDefinition, defaultRoomOptions, RoomDefinitionKey } from '@definitions/rooms/room'
import { Socket } from 'socket.io-client'

interface Props {
	webSocket: Socket | null
}

export default function RoomPage(props: Props) {
	let isInitialRender = useRef(true)

	function handleClick(roomNumber: number) {
		let currentRoom = Number(roomNumber)
		const roomWebSocketMessage: RoomRequestDefinition = {
			sender: 'USER',
			recipient: 'SERVER',
			action: 'REQUEST',
			payload: {
				...defaultRoomDefinition,
				isConnected: true,
				room: currentRoom,
			} as RoomDefinition,
		}
		props.webSocket?.emit(RoomDefinitionKey, roomWebSocketMessage)
		console.log('requested to join room')
	}

	useEffect(() => {})

	props.webSocket?.on('message', (message: string) => {
		console.log(`Received message: ${message}`)
	})

	return (
		<div>
			<h1>Hi, I am your room page</h1>
			{/* on click, send a websocket message to request to join a room */}
			<button
				onClick={(event: MouseEvent<HTMLButtonElement>) => handleClick(defaultRoomOptions[0])}
				value={defaultRoomOptions[0]}
			>
				Click me to join room 1!
			</button>
			<button
				onClick={(event: MouseEvent<HTMLButtonElement>) => handleClick(defaultRoomOptions[1])}
				value={defaultRoomOptions[1]}
			>
				Click me to join room 2!
			</button>
			<button
				onClick={(event: MouseEvent<HTMLButtonElement>) => handleClick(defaultRoomOptions[2])}
				value={defaultRoomOptions[2]}
			>
				Click me to join room 3!
			</button>
			<button
				onClick={(event: MouseEvent<HTMLButtonElement>) => handleClick(defaultRoomOptions[3])}
				value={defaultRoomOptions[3]}
			>
				Click me to join room 4!
			</button>

			{/* {isClicked ? <Redirect webSocket={props.webSocket} /> : null} */}
		</div>
	)
}
