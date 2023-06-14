'use client'
import { useState } from 'react'
import RoomCard from '~/components/common/card/roomCard/RoomCard'
import { roomsData } from './data'
import { RoomOccupancyDefinition, defaultRoomOccupancyDefinition } from '~/definitions/layout/room'

export default function Rooms() {
	const [room1, setRoom1] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
	const [room2, setRoom2] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
	const [room3, setRoom3] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
	const [room4, setRoom4] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)

	return (
		<div className="grid grid-rows-4 justify-items-center gap-8 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-1 lg:gap-5">
			{/* flex justify-center gap-4 */}
			<RoomCard
				heading={roomsData[0]!.heading}
				imageUrl={roomsData[0]!.imageUrl}
				alt={roomsData[0]!.alt}
				occupancy={room1}
			/>
			<RoomCard
				heading={roomsData[1]!.heading}
				imageUrl={roomsData[1]!.imageUrl}
				alt={roomsData[1]!.alt}
				occupancy={room2}
			/>
			<RoomCard
				heading={roomsData[2]!.heading}
				imageUrl={roomsData[2]!.imageUrl}
				alt={roomsData[2]!.alt}
				occupancy={room3}
			/>
			<RoomCard
				heading={roomsData[3]!.heading}
				imageUrl={roomsData[3]!.imageUrl}
				alt={roomsData[3]!.alt}
				occupancy={room4}
			/>
		</div>
	)
}
