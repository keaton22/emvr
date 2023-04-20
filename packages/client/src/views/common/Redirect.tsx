import { useEffect, useState } from 'react'
import PassengerHome from '~/views/passenger/Home'
import PilotHome from '~/views/pilot/Home'
import { Socket } from 'socket.io-client'

interface Props {
	webSocket: Socket | null
    room: number | null
}

export default function Redirect(props: Props) {
    const { webSocket, room } = props
	const [isXrDevice, setIsXrDevice] = useState<boolean | null>(null)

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

	// if the user is a "passenger"
	if (isXrDevice) {
		return <PassengerHome webSocket={webSocket} room={room} />

		// if the user is a "pilot"
	} else {
		return <PilotHome webSocket={webSocket} room={room}/>
	}
}
