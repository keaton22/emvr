import { Socket } from 'socket.io-client'
import { useState, useRef, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import Redirect from '~/views/common/Redirect'

interface Props {
	webSocket: Socket | null
}

export default function Room(props: Props) {
	const { webSocket } = props

    const params = useParams();
    const { id } = params

	let isInitialRender = useRef(true)
	const [currentRoom, setCurrentRoom] = useState<string | undefined>(id)

	// webSocket?.on('message', (roomNumber: string) => {
	// 	console.log(`Received socket message: Room ${roomNumber} joined!`)
	// 	setCurrentRoom(roomNumber)
	// })

	return (
		<Redirect
			webSocket={webSocket}
			// room={currentRoom}
		/>
	)
}