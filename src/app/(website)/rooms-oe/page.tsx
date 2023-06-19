'use client'
import { useEffect, useState, use } from 'react'
import { OccupancyDefinition, OccupancyKey, OccupancyKeyDefinition } from '~/definitions/occupancy/_occupancy'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import Link from 'next/link'
import { pusherClient } from '~/lib/pusher'
import PusherClient from 'pusher-js'
// import { isXrDeviceSupported } from '~/utils/actions'

// fetch the initial room data
async function roomDataHandler() {
	try {
		const response = await fetch('api/pusher/occupancy', {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
			},
		})
		const roomData: OccupancyDefinition[] = await response.json()
		return roomData
	} catch {
		console.error('Error in GET request to retrieve room data')
	}
}

// ! For testing DISCONNECT && AUTH
async function testingAuth(testerMessage: any) {
	try {
		const response = await fetch('api/pusher/user-auth', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(testerMessage),
		})
		const data: any = await response.json()
		console.log('responded data', data)
		return data
	} catch (error) {
		console.error('Error ERROR', error)
	}
}

// set the value to a variable that can be used in the main component
const roomData = roomDataHandler()

export default function Rooms() {
	const [rooms, setRooms] = useState<OccupancyDefinition[]>([])
	const [isXrDevice, setIsXrDevice] = useState<boolean | null>()

	// get the initial room data
	const roomArray = use(roomData)

	// ! For testing DISCONNECT
	// console.log(pusherClient.connection.socket_id)
	useEffect(() => {
		if (roomArray !== null) {
			setRooms(roomArray!)
			console.log('room state', roomArray)
			if (pusherClient.connection.socket_id !== undefined) {
				const message = { socket_id: pusherClient.connection.socket_id }
				console.log('message', message)
				testingAuth(message)
			}
		} else {
			console.error('error in retrieving room data')
		}
	}, [pusherClient.connection.socket_id])

	// ? check if the user has XR session support
	// const isXrDevice = use(isXrDeviceSupported)
	// console.log('is XR supported:', isXrDevice)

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

	// listen for any changes to the 'occupancy' on the channel
	// then setRooms with the updated data
	useEffect(() => {
		const occupancyChannel = pusherClient.subscribe(OccupancyKey)

		occupancyChannel.bind('OCCUPANCY EVENT', (message: MessageDefinition<OccupancyKeyDefinition>) => {
			setRooms(message.payload.occupancy)
			console.log('OCCUPANCY EVENT', message.payload.occupancy)
		})

		return () => {
			pusherClient.unsubscribe(OccupancyKey)
			pusherClient.unsubscribe('OCCUPANCY EVENT')
		}
	}, [])

	// ! For testing DISCONNECT
	useEffect(() => {
		const channel = pusherClient.subscribe('presence-channel')

		channel.bind('test', () => {
			console.log('presence channel succeeded')
		})
		// when a new member successfully subscribes to the channel
		channel.bind('pusher:subscription_succeeded', (members: any) => {
			console.log('members subscribed', members.count)
			// total subscribed
			console.log('pusher subscription SUCCEEDED')
		})

		return () => {
			pusherClient.unsubscribe('presence-channel')
		}
	}, [])

	return (
		<div>
			<h2 id="title">Hi, I am your room page! ⭐</h2>
			{rooms.length > 0
				? // if the rooms 'occupancy' array isn't empty, list the room 'occupancy' in that array in the UI
				  rooms.map((room, index) => {
						// determine whether this room is open to the current user based on their role (pilot vs. passenger)
						let isRoomOpen: boolean = false
						// if the user is a pilot and there is not already a pilot in this room, let the room be open
						if (!isXrDevice && !room.isPilotConnected) {
							isRoomOpen = true
						}
						// if the user is a passenger and there is not already a passenger in this room, let the room be open
						if (isXrDevice && !room.isPassengerConnected) {
							isRoomOpen = true
						}
						// in all other cases, this room is closed and not eligible for connection
						// by the current user (because the variable has a default value of 'false')

						return (
							<div
								key={`room${index}`}
								className="mt-5"
							>
								<Link href={`${room.id}`}>
									<button
										disabled={!isRoomOpen}
										className={isRoomOpen ? '' : 'text-gray-400 line-through'}
									>
										Start Session {room.id}
									</button>
								</Link>
								<h1>Is Passenger Connected: {`${room.isPassengerConnected}`}</h1>
								<h1>Is Pilot Connected: {`${room.isPilotConnected}`}</h1>
							</div>
						)
				  })
				: // if the room 'occupancy' array is empty, show a loading state (because we're probably waiting on the 'occupancy' data to load)
				  null}
		</div>
	)
}
