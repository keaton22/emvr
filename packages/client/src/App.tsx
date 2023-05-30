import './App.css'
import { useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from '~/views/common/Home'
import Rooms from '~/views/common/Rooms'
import PilotHome from '~/views/pilot/Home'
import PassengerHome from '~/views/passenger/Home'

export default function App() {
	const [webSocket, setWebSocket] = useState<Socket | null>(null)
	const [isWebSocketLoaded, setIsWebSocketLoaded] = useState<boolean>(false)
	const [isXrDevice, setIsXrDevice] = useState<boolean | null>(null)
	const [isViewLoaded, setIsViewLoaded] = useState<boolean>(false)

	// detect if the user is using an XR device vs. using a "normal" device
	useEffect(() => {
		function checkXrSessionSupport(): Promise<boolean> {
			return new Promise<boolean>((resolve, reject) => {
				if (navigator.xr) {
					resolve(navigator.xr.isSessionSupported('immersive-vr'))
				} else {
					reject(false)
				}
			})
		}
		checkXrSessionSupport().then((xrSessionSupport) => {
			setIsXrDevice(xrSessionSupport)
			console.log('XR Session Support', xrSessionSupport)
		})
	}, [])

	// establish a WebSockets connection
	useEffect(() => {
		const newWebSocket = io('http://localhost:5000')
		setWebSocket(newWebSocket)
		setIsWebSocketLoaded(true)
		console.log('websocket connection established')
		return () => {
			newWebSocket.disconnect()
			setWebSocket(null)
			setIsWebSocketLoaded(false)
		}
	}, [setWebSocket])

	// determine if the page is finished loading yet
	useEffect(() => {
		// if we've determined if this device is an XR device or not, and
		// the websocket connection has been established
		if (isXrDevice !== null && webSocket !== null) {
			setIsViewLoaded(true)
		}
	}, [isXrDevice, webSocket])

	// if we're still waiting on state stuff to load
	if (!isViewLoaded) {
		return <span>loading...</span>
	}
	// if all the state stuff has finished loading
	else {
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
							element={
								<Rooms
									webSocket={webSocket}
									isWebSocketLoaded={isWebSocketLoaded}
									isXrDevice={isXrDevice as boolean}
								/>
							}
						></Route>
						<Route
							path="rooms/:roomId"
							element={
								isXrDevice ? (
									<PassengerHome webSocket={webSocket} />
								) : (
									<PilotHome webSocket={webSocket} />
								)
							}
						/>
					</Routes>
				</BrowserRouter>
			</div>
		)
	}
}
