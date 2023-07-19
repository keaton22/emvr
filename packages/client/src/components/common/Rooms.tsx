import { useEffect, useState } from 'react'
import { RoomCard } from './RoomCard'
import { fetchJson } from '~/utils'
import { RoomOccupancyDefinition, defaultRoomOccupancyDefinition } from '@definitions/layout/room'

const roomData = await fetchJson('src/assets/data/roomData.json')

export function Rooms() {
	const [room1, setRoom1] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
	const [room2, setRoom2] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
	const [room3, setRoom3] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
	const [room4, setRoom4] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)

	return (
		<div className="flex justify-center gap-4">
			<RoomCard
				title={roomData[0]['title']}
				imageUrl={roomData[0]['image']}
				alt={roomData[0]['alt']}
				occupancy={room1}
			/>
			<RoomCard
				title={roomData[1]['title']}
				imageUrl={roomData[1]['image']}
				alt={roomData[1]['alt']}
				occupancy={room2}
			/>
			<RoomCard
				title={roomData[2]['title']}
				imageUrl={roomData[2]['image']}
				alt={roomData[2]['alt']}
				occupancy={room3}
			/>
			<RoomCard
				title={roomData[3]['title']}
				imageUrl={roomData[3]['image']}
				alt={roomData[3]['alt']}
				occupancy={room4}
			/>
		</div>
	)
}
