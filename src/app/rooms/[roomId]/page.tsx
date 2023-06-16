'use client'
import {useEffect, useState, useRef } from 'react'
import { pusherClient } from '~/lib/pusher'
import PilotHome from '~/app/_views/pilot/home'
import PassengerHome from '~/app/_views/passenger/home'

export default function SingleRoomPage() {
    let isInitialRender = useRef(true)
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
    

    return (
        isXrDevice ? <PassengerHome /> : <PilotHome />
    )
  
}
