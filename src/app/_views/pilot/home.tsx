'use client'
import VisualControlPanel from './components/VisualControlPanel'
import HapticControlPanel from './components/HapticControlPanel'
import AudioControlPanel from './components/AudioControlPanel'
import SpeedSlider from './components/SpeedSlider'
import { useParams } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { pusherClient } from '~/lib/pusher'
import { useBackButton, updateConnection } from '~/utils'



export default function PilotHome() {
    let isInitialRender = useRef(true)
	const { roomId } = useParams()

    	// when the page loads, send a websocket message to the 'connection' endpoint (with instructions to 'connect' to to the 'roomId')
	useEffect(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(roomId, 'PILOT', 'SERVER', 'CONNECT')
		}
	}, [roomId])

	// when leaving the page, send a websocket message to the 'connection' endpoint (with instructions to 'disconnect' from the 'roomId')
	useBackButton(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(roomId, 'PILOT', 'SERVER', 'DISCONNECT')
            pusherClient.unsubscribe(roomId)
        }
	})

	// subscribe listen for updates to the 'speed' stimuli
	// useEffect(() => {
	// 	if (roomId !== undefined) {
	// 		const pilotChannel = pusherClient.subscribe(roomId)

	// 		// listen for updates to 'speed' stimuli
	// 		// to prevent duplicate connections & unsubscribe the client from the channel upon leaving the page
	// 		return () => {
	// 			pusherClient.unsubscribe(roomId)
	// 		}
	// 	} else {
	// 		console.error('roomId is undefined')
	// 	}
	// }, [])

	// if the roomId is invalid, show the equivalent of a 404 page
	if (roomId === undefined) {
		return <span>Invalid Room</span>
	}


	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<VisualControlPanel roomId={roomId} />
			<AudioControlPanel roomId={roomId} />
			<HapticControlPanel roomId={roomId} />
			<SpeedSlider roomId={roomId} />
		</div>
	)
}
