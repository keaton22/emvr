'use client'
import { useEffect, useState, use } from 'react'
import { OccupancyDefinition, OccupancyKey, OccupancyKeyDefinition } from '~/definitions/occupancy/_occupancy'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import Link from 'next/link'
import { pusherClient } from '~/lib/pusher'

// using this fixes the INVALID URL error that randomly gets thrown when refreshing the page
const dataURL = 'http://localhost:3000/api/pusher/occupancy'
// GET the initial room data
async function roomDataHandler() {
	try {
		const response = await fetch(dataURL, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
			},
		})
		const roomData: OccupancyDefinition[] = await response.json()
		return roomData
	} catch (error) {
		console.error('Error in GET request to retrieve room data', error)
	}
}

export default function Rooms() {
	const [rooms, setRooms] = useState<OccupancyDefinition[]>([])
	const [isXrDevice, setIsXrDevice] = useState<boolean | null>()

	// set up the initial room data on page load
	// ! TODO: create a loading state for this
	useEffect(() => {
		roomDataHandler()
			.then((roomData) => {
				if (roomData !== undefined) {
					setRooms(roomData)
				} else {
					console.error('room data is undefined!')
				}
			})
			.catch((error) => {
				console.error('error in retrieving room data', error)
			})
	}, [])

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
		checkXrSessionSupport()
			.then((xrSessionSupport) => {
				setIsXrDevice(xrSessionSupport)
				console.log('XR Session Support', xrSessionSupport)
			})
			.catch((error) => {
				console.error('Error in checking XR session support', error)
			})
	}, [])

	// listen for any changes to the 'occupancy' on the channel then setRooms with the updated data
	useEffect(() => {
		const occupancyChannel = pusherClient.subscribe(OccupancyKey)

		occupancyChannel.bind('OCCUPANCY EVENT', (message: MessageDefinition<OccupancyKeyDefinition>) => {
			// fetch the most updated room data
			roomDataHandler()
				.then((roomData) => {
					if (roomData !== undefined) {
						setRooms(roomData)
					} else {
						console.error('room data is undefined!')
					}
				})
				.catch((error) => {
					console.error('error in retrieving room data', error)
				})

			// ! Preferred to get it in the message, but it has bugs with sending the most updated data
			// if (message.payload.occupancy !== null) {
			// 	setRooms(message.payload.occupancy)
			// } else {
			// 	console.error('message is null')
			// }
		})

		return () => {
			pusherClient.unsubscribe(OccupancyKey)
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
