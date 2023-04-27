import { Socket } from 'socket.io-client'
import { useState, useRef } from 'react'
import { defaultRoomDefinition, RoomDefinition, RoomDefinitionKey } from '@definitions/rooms/room'
import { RoomRequestDefinition } from '@definitions/webSocketsApi/message'
import Redirect from '~/views/common/Redirect'

interface Props {
	webSocket: Socket | null
}

export default function RoomThree(props: Props) {
	const { webSocket } = props
	let isInitialRender = useRef(true)
	const [currentRoom, setCurrentRoom] = useState<string | null>('3')

	webSocket?.on('message', (roomNumber: string) => {
		console.log(`Received socket message: Room ${roomNumber} joined!`)
		setCurrentRoom(roomNumber)
	})

	function handleReload() {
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
		webSocket?.emit(RoomDefinitionKey, roomWebSocketMessage)
		console.log(`Requested to join Room ${currentRoom}`)
	}

	if (!isInitialRender.current) {
		handleReload()
	} else {
		isInitialRender.current = false
	}

	return (
		<Redirect
			webSocket={webSocket}
			room={currentRoom}
		/>
	)
}
