import './App.css'
import Redirect from '~/views/common/Redirect'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import RoomHomePage from '~/views/common/Rooms'
import Home from '~/views/common/Home'
import RoomOne from '~/views/common/Rooms/One'
import RoomTwo from '~/views/common/Rooms/Two'
import RoomThree from '~/views/common/Rooms/Three'
import RoomFour from '~/views/common/Rooms/Four'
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
			<BrowserRouter>
				<Routes>
					<Route
						path="/"
						element={<Home webSocket={webSocket} />}
					/>
					<Route
						path="rooms"
						element={<RoomHomePage webSocket={webSocket} />}
					/>
					<Route
						path="room_one"
						element={<RoomOne webSocket={webSocket} />}
					/>
					<Route
						path="room_two"
						element={<RoomTwo webSocket={webSocket} />}
					/>
					<Route
						path="room_three"
						element={<RoomThree webSocket={webSocket} />}
					/>
					<Route
						path="room_four"
						element={<RoomFour webSocket={webSocket} />}
					/>
				</Routes>
				{/* <Redirect webSocket={webSocket} /> */}
			</BrowserRouter>
		</div>
	)
}
