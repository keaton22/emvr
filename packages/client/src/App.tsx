import './App.css'
import Redirect from '~/views/common/Redirect'
import { useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import RoomHomePage from '~/views/common/Rooms'
import Home from '~/views/common/Home'
import Room from '~/views/common/Room'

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
					>
					</Route>
                    <Route
							path="rooms/:id"
							element={<Room webSocket={webSocket} />}
						/>

				</Routes>
			</BrowserRouter>
		</div>
	)
}
