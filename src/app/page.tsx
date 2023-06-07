'use client'
import { type NextPage } from 'next'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { pusherClient } from '~/app/lib/pusher'

const Home: NextPage = () => {
	const [isPusherConnected, setIsPusherConnected] = useState<boolean>(false)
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

	// bind the client to any state changes in the connection event
	pusherClient.connection.bind('state_change', function (state: any) {
		console.log('current client connection:', state.current)
		state.current === 'connected' ? setIsPusherConnected(true) : setIsPusherConnected(false)
	})

	useEffect(() => {
		// if we've determined if this device is an XR device or not, and
		// the pusher connection has been established
		if (isXrDevice !== null && isPusherConnected) {
			setIsViewLoaded(true)
			console.log('done')
		}
	}, [isXrDevice, isPusherConnected])

	// if we're still waiting on state stuff to load
	if (!isViewLoaded) {
		return <span>loading...</span>
	}

	return (
		<div>
			<h1>Hello World! 🌎 I am your home page.</h1>
			<Link href="/rooms">Click me to go to the room page 🌟 </Link>
		</div>
	)
}

export default Home
