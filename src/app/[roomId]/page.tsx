'use client'
import { useEffect, useState, useRef } from 'react'
import PilotHome from './components/pilot/Home'
import PassengerHome from './components/passenger/Home'

export default function SingleRoomPage() {
	const isInitialRender = useRef(true)
	const [isXrDevice, setIsXrDevice] = useState<boolean | null>(null)
	const [isViewLoaded, setIsViewLoaded] = useState<boolean>(false)

	// detect if the user is using an XR device vs. using a "normal" device
	useEffect(() => {
		async function checkXrSessionSupport(): Promise<boolean> {
			// if webXR is not supported on the users browser (safari or firefox), return false
			if (navigator.xr === undefined) {
				console.warn('this device does not support the WebXR specifications')
				return false
			}

			return new Promise<boolean>((resolve, reject) => {
				if (navigator.xr) {
					resolve(navigator.xr.isSessionSupported('immersive-vr'))
				} else {
					console.warn(`this device does not support the 'immersive-vr' session specifications `)
					reject(false)
				}
			})
		}
		checkXrSessionSupport()
			.then((xrSessionSupport) => {
				setIsXrDevice(xrSessionSupport)
				console.log('XR Session Support', xrSessionSupport)
			})
			.catch((error) => {
				console.error('Error in checking XR session support', error)
			})
	}, [])

	// ! move this to loading.tsx
	useEffect(() => {
		if (!isInitialRender.current) {
			// if we've determined if this device is an XR device or not
			if (isXrDevice !== null) {
				setIsViewLoaded(true)
			}
			// if isXr is still null, leave the loading state and do nothing
		} else {
			isInitialRender.current = false
		}
	}, [isXrDevice])

	// if we're still waiting on state stuff to load > this will migrate to `loading.tsx` page in future dev
	if (!isViewLoaded) {
		return <span>loading...</span>
	}

	return isXrDevice ? <PassengerHome /> : <PilotHome />
}
