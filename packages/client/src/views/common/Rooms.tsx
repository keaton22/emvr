import { useRef, MouseEvent, useEffect } from 'react'
// import { RoomRequestDefinition } from '@definitions/webSocketsApi/message'
import { RoomDefinition } from '@definitions/rooms/room'
import { Socket } from 'socket.io-client'
import { Outlet, Link } from 'react-router-dom'

interface Props {
	webSocket: Socket | null
}

const defaultRoomOptions = ['1', '2', '3', '4']

export default function RoomHomePage(props: Props) {
	props.webSocket?.on('current room occupancy', (currentRoom: RoomDefinition) => {
		console.log(currentRoom)
	})

	return (
		<div>
			<h1>Hi, I am your room page! ⭐</h1>

			{/* map through room options and dynamically route them */}

			{defaultRoomOptions.map((roomId) => {
				return (
					<Link
						to={`${roomId}`}
						key={roomId}
					>
						<button key={roomId}>Click me to join room {roomId}!</button>
					</Link>
				)
			})}
		</div>
	)
}
