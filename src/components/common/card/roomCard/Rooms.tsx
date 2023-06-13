// 'use client'
// import { useState } from 'react'
// import { RoomCard } from './RoomCard'
// import { fetchJson } from '~/utils/api'
// import { RoomOccupancyDefinition, defaultRoomOccupancyDefinition } from '~/definitions/layout/room'

// const roomData = await fetchJson('~/assets/data/roomData.json')

// export default function Rooms() {
// 	const [room1, setRoom1] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
// 	const [room2, setRoom2] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
// 	const [room3, setRoom3] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)
// 	const [room4, setRoom4] = useState<RoomOccupancyDefinition>(defaultRoomOccupancyDefinition)

// 	return (
// 		<div className="flex justify-center gap-4">
// 			<RoomCard
// 				heading={roomData[0]['title']}
// 				imageUrl={roomData[0]['image']}
// 				alt={roomData[0]['alt']}
// 				occupancy={room1}
// 			/>
// 			<RoomCard
// 				heading={roomData[1]['title']}
// 				imageUrl={roomData[1]['image']}
// 				alt={roomData[1]['alt']}
// 				occupancy={room2}
// 			/>
// 			<RoomCard
// 				heading={roomData[2]['title']}
// 				imageUrl={roomData[2]['image']}
// 				alt={roomData[2]['alt']}
// 				occupancy={room3}
// 			/>
// 			<RoomCard
// 				heading={roomData[3]['title']}
// 				imageUrl={roomData[3]['image']}
// 				alt={roomData[3]['alt']}
// 				occupancy={room4}
// 			/>
// 		</div>
// 	)
// }
