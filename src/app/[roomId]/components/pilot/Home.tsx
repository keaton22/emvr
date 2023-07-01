'use client'
import VisualControlPanel from './VisualControlPanel'
import HapticControlPanel from './HapticControlPanel'
import AudioControlPanel from './AudioControlPanel'
import SpeedSlider from './SpeedSlider'
import { useParams } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { pusherClient } from '~/lib/pusher'
import { useBackButton, updateConnection } from '~/utils'
import { PresenceChannel } from 'pusher-js'
import { User } from '~/definitions/occupancy/_occupancy'
import { NextResponse } from 'next/server'
import { ResponseBody } from '~/definitions/pusherApi/message'

export default function PilotHome() {
	const isInitialRender = useRef(true)
	// ! How to fix this?
	const { roomId }: any = useParams()
	const [isConnected, setIsConnected] = useState<boolean>(false)

	// create a clientId holder for when the connection is established
	let user: User = {
		id: pusherClient.connection.socket_id,
		sender: 'PILOT',
	}

	// BUG: clientId is null upon reload
    // FIX: a 'loading state' occurs while the connection is reestablished
	pusherClient.connection.bind('state_change', function (state: any) {
		if (state === 'connected') {
			user.id = pusherClient.connection.socket_id
		} else {
			setIsConnected(false)
		}
	})

	// when the page loads, send a pusher message to the 'connection' endpoint (with instructions to 'connect' to to the 'roomId')
	useEffect(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			// if the Pusher instance has not been initialized yet
			if (user.id !== null) {
				updateConnection(roomId, user, 'SERVER', 'CONNECT', (callback: NextResponse<ResponseBody>) => {
					if (callback.status === 200) {
						// set the state to TRUE so that the PILOT is allowed to send Pusher updates
						setIsConnected(true)

						// subscribe to the room in case the PILOT needs to hear anything from the server
						const pilotChannel = pusherClient.subscribe('room-' + roomId) as PresenceChannel

						return () => {
							pusherClient.unsubscribe('room-' + roomId)
						}
					} else {
						console.error('Pusher client connection failed status: ' + callback.status)
					}
				})
			} else {
			}
		}
	}, [roomId, user])

	// when leaving the page, send a pusher message to the 'connection' endpoint (with instructions to 'disconnect' from the 'roomId')
	useBackButton(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(roomId, user, 'SERVER', 'DISCONNECT', (callback: NextResponse<ResponseBody>) => {
				if (callback.status === 200) {
					// unsubscribe from the room
					pusherClient.unsubscribe('room-' + roomId)
					setIsConnected(false)
				} else {
					console.error('Pusher client disconnection failed status: ' + callback.status)
				}
			})
		}
	})

	// ! A temporary solution to the disconnect problem
	window.onbeforeunload = () => {
		updateConnection(roomId, user, 'SERVER', 'DISCONNECT', (callback: NextResponse<ResponseBody>) => {
			if (callback.status === 200) {
				setIsConnected(false)
                pusherClient.unsubscribe('room-' + roomId)
			} else {
				console.error('error', callback.status)
			}
		})
	}

	window.onunload = () => {
		updateConnection(roomId, user, 'SERVER', 'DISCONNECT', (callback: NextResponse<ResponseBody>) => {
			if (callback.status === 200) {
				setIsConnected(false)
                pusherClient.unsubscribe('room-' + roomId)
			} else {
				console.error('error', callback.status)
			}
		})
	}

	// if the roomId is invalid, show the equivalent of a 404 page
	if (roomId === undefined) {
		return <span>Invalid Room</span>
	}
	if (!isConnected) {
		return <h1>Your connection has not been approved! 🛑 </h1>
	}

    // ! These styled components for the control panel don't correctly load in this codebase, but I tested with Jordan's branch 
    // ! and it does display correctly, waiting for the merge into my branch to show the styled control panel elements
	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<VisualControlPanel
				roomId={roomId}
				isConnected={isConnected}
			/>
			<AudioControlPanel
				roomId={roomId}
				isConnected={isConnected}
			/>
			<HapticControlPanel
				roomId={roomId}
				isConnected={isConnected}
			/>
			<SpeedSlider
				roomId={roomId}
				isConnected={isConnected}
			/>
		</div>
	)
}