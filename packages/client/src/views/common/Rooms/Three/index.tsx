import { Socket } from 'socket.io-client'
import { useState } from 'react'
import { Outlet, Link } from "react-router-dom";
import Redirect from '~/views/common/Redirect'



interface Props {
	webSocket: Socket | null
}

export default function RoomThree(props: Props) {
    const { webSocket } = props

    const [currentRoom, setCurrentRoom] = useState<number | null>(null)

    webSocket?.on('message', (roomNumber: number) => {
		console.log(`Received socket message: Room ${roomNumber} joined!`)
        setCurrentRoom(roomNumber)
		// On this message, find which room was joined and deactivate that room
	})

  return (
    // <Redirect webSocket={webSocket} /> 
    <Redirect webSocket={webSocket} room={currentRoom} /> 
  )
}
