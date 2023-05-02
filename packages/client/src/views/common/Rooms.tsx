import { useRef, MouseEvent, useEffect } from 'react'
// import { RoomRequestDefinition } from '@definitions/webSocketsApi/message'
// import { defaultRoomDefinition, RoomDefinition, defaultRoomOptions, RoomDefinitionKey } from '@definitions/rooms/room'
import { Socket } from 'socket.io-client'
import { Outlet, Link } from 'react-router-dom'

interface Props {
	webSocket: Socket | null
}

interface RoomDefinition {
    roomId: string
}

const defaultRoomOptions = ['1', '2', '3', '4']

export default function RoomHomePage(props: Props) {
	const { webSocket } = props

	return (
		<div>
			<h1>Hi, I am your room page! ⭐</h1>

			{/* map through room options and display each as a button that onClick will trigger the handleClick function */}

			{defaultRoomOptions.map((roomId) => {
				return (
					<Link
						to={`${roomId}`}
						key={roomId}
					>
						<button
							// onClick={() => handleClick(roomId)}
							key={roomId}
						>
							Click me to join room {roomId}!
						</button>
					</Link>
				)
			})}
		</div>
	)
}
