'use client'
import { type NextPage } from 'next'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import PusherClient from 'pusher-js'
import { pusherClient } from '~/app/lib/pusher'

// import Home from '~/views/common/Home'
// import Rooms from '~/views/common/Rooms'
// import PilotHome from '~/views/pilot/Home'
// import PassengerHome from '~/views/passenger/Home'

// export const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
//     cluster: process.env.NEXT_PUBLIC_CLUSTER!,
//     forceTLS: true,
//     enabledTransports: ['ws'],
// })

const Home: NextPage = () => {
	const [pusherConnection, setPusherConnection] = useState<PusherClient | null>()
	const [isPusherLoaded, setIsPusherLoaded] = useState<boolean>(false)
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
	// useEffect(() => {
	// 	// const newWebSocket = io('http://localhost:5000')
	// 	// setWebSocket(newWebSocket)
	// 	// setIsWebSocketLoaded(true)
	// 	// console.log('websocket connection established')
	// 	// return () => {
	// 	// 	newWebSocket.disconnect()
	// 	// 	setWebSocket(null)
	// 	// 	setIsWebSocketLoaded(false)
	// 	// }

	// 	// const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
	// 	// 	cluster: process.env.NEXT_PUBLIC_CLUSTER!,
	// 	// 	forceTLS: true,
	// 	// 	enabledTransports: ['ws'],
	// 	// })
	// 	setPusherConnection(pusherClient)
	// 	setIsPusherLoaded(true)
	// 	console.log('pusher connection established')
	// 	return () => {
	// 		pusherClient.disconnect()
	// 		setPusherConnection(null)
	// 		setIsPusherLoaded(false)
	// 	}
	// }, [setPusherConnection])
	// determine if the page is finished loading yet
	useEffect(() => {
        // console.log('conneciton state', pusherClient.connection.state)
        // pusherClient.connection.bind('state_change', function(states: any) {
        //     const prevState = states.previous
        //     const currState = states.current

        //     console.log(prevState, currState)
        // })

        // console.log(pusherClient.connection.state)

		// if we've determined if this device is an XR device or not, and
		// the websocket connection has been established
		if (isXrDevice !== null ) {
			setIsViewLoaded(true)
            console.log('done')
		}
	}, [isXrDevice])

	// if we're still waiting on state stuff to load
	// if (!isViewLoaded) {
	// 	return <span>loading...</span>
	// }

	return (
		<div>
			<h1>Hello World! 🌎 I am your home page.</h1>
			<Link href="/common">Click me to go to the room page 🌟 </Link>
		</div>
	)
}

export default Home
