import './App.css'
import Redirect from '~/views/common/Redirect'
import { useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'

export default function App() {
	const [webSocket, setWebSocket] = useState<Socket | null>(null)

	// Establish a WebSockets connection
	useEffect(() => {
		const newWebSocket = io('http://localhost:5000')
		setWebSocket(newWebSocket)
		console.log('websocket connection established')
		return () => {
			newWebSocket.disconnect()
		}
	}, [setWebSocket])

	return (
		<div className="App">
			<Redirect webSocket={webSocket} />
		</div>
	)
}
