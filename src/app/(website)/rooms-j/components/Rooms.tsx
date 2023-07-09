'use client'
import { useState } from 'react'
import RoomCard from './RoomCard'
import { roomsData } from '../data'
import { RoomOccupancyDefinition, defaultRoomOccupancyDefinition } from '~/definitions/layout/room'
import { useEffect } from 'react'
import { OccupancyDefinition } from '~/definitions/occupancy/_occupancy'
import Link from 'next/link'
import { PresenceChannel } from 'pusher-js'
import PusherClient from 'pusher-js'

export default function Rooms() {
	const [isXrDevice, setIsXrDevice] = useState<boolean | null>()
	const [room1, setRoom1] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
	const [room2, setRoom2] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
	const [room3, setRoom3] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
	const [room4, setRoom4] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)

    const presenceArray = [{ id: 'presence-1' }, { id: 'presence-2' }, { id: 'presence-3' }, { id: 'presence-4' }]

    // filter through each of the members on the channel and set state accordingly
    function setPresenceData(member: Record<string, any>, index: number) {
        if (member.info.type === 'PASSENGER') {
            switch (index) {
                case 0:
                    setRoom1({
                        isPassengerConnected: true,
                        isPilotConnected: room1.isPilotConnected,
                    })
                    break
                case 1:
                    setRoom2({
                        isPassengerConnected: true,
                        isPilotConnected: room2.isPilotConnected,
                    })
                    break
                case 2:
                    setRoom3({
                        isPassengerConnected: true,
                        isPilotConnected: room3.isPilotConnected,
                    })
                    break
                case 3:
                    setRoom4({
                        isPassengerConnected: true,
                        isPilotConnected: room4.isPilotConnected,
                    })
                    break
            }
        } else if (member.info.type === 'PILOT') {
            switch (index) {
                case 0:
                    setRoom1({
                        isPassengerConnected: room1.isPassengerConnected,
                        isPilotConnected: true,
                    })
                    break
                case 1:
                    setRoom2({
                        isPassengerConnected: room2.isPassengerConnected,
                        isPilotConnected: true,
                    })
                    break
                case 2:
                    setRoom3({
                        isPassengerConnected: room3.isPassengerConnected,
                        isPilotConnected: true,
                    })
                    break
                case 3:
                    setRoom4({
                        isPassengerConnected: room4.isPassengerConnected,
                        isPilotConnected: true,
                    })
                    break
            }
        }
    }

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
				console.error('error in checking XR session support', error)
			})
	}, [])


	useEffect(() => {
		// initialize a new pusher client instance with the params of USER for room home page access to presence-channel
		const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
			cluster: process.env.NEXT_PUBLIC_CLUSTER!,
			forceTLS: true,
			enabledTransports: ['ws'],
			channelAuthorization: {
				endpoint: 'api/pusher/auth',
				transport: 'ajax',
				params: { sender: 'USER', roomId: 'HOME', action: 'CONNECT', recipient: 'SERVER' },
			},
		})

		// subscribe to each channel based on the array of channels provided
		presenceArray.forEach((channel, index) => {
			const presenceChannel = pusherClient.subscribe(channel.id) as PresenceChannel


			presenceChannel.bind('pusher:subscription_succeeded', (members: Record<string, any>) => {
				console.log('initial members after subscription succeeded', members)
				members.each((member: Record<string, any>) => {
					setPresenceData(member, index)
				})
			})

			// when a new member joins the chat
			presenceChannel.bind('pusher:member_added', (member: Record<string, any>) => {
				console.log('member added', member)
                setPresenceData(member, index)
			})

			// when a member leaves the chat
			presenceChannel.bind('pusher:member_removed', (member: Record<string, any>) => {
				console.log('member removed', member)
                setPresenceData(member, index)
			})
		})

		// this has to be outside of array map in order for it to function correctly
		return () => {
			pusherClient.unsubscribe(presenceArray[0]!.id)
			pusherClient.unsubscribe(presenceArray[1]!.id)
			pusherClient.unsubscribe(presenceArray[2]!.id)
			pusherClient.unsubscribe(presenceArray[3]!.id)
		}
	}, [presenceArray])

	return (
		<div className="grid grid-rows-4 justify-items-center gap-8 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-1 lg:gap-5">
			<RoomCard
				heading={roomsData[0]!.heading}
				imageUrl={roomsData[0]!.imageUrl}
				alt={roomsData[0]!.alt}
				roomUrl={roomsData[0]!.roomUrl}
				occupancy={room1}
			/>
			<RoomCard
				heading={roomsData[1]!.heading}
				imageUrl={roomsData[1]!.imageUrl}
				alt={roomsData[1]!.alt}
				roomUrl={roomsData[1]!.roomUrl}
				occupancy={room2}
			/>
			<RoomCard
				heading={roomsData[2]!.heading}
				imageUrl={roomsData[2]!.imageUrl}
				alt={roomsData[2]!.alt}
				roomUrl={roomsData[2]!.roomUrl}
				occupancy={room3}
			/>
			<RoomCard
				heading={roomsData[3]!.heading}
				imageUrl={roomsData[3]!.imageUrl}
				alt={roomsData[3]!.alt}
				roomUrl={roomsData[3]!.roomUrl}
				occupancy={room4}
			/>
		</div>
	)
}
