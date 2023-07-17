// TYPES
export interface RoomOccupancyDefinition {
	isPilotConnected: boolean
	isPassengerConnected: boolean
}

export interface RoomCardDefinition {
	heading: string
	imageUrl: string
	roomUrl: string
	alt: string
	occupancy: RoomOccupancyDefinition
    isDisabled: boolean
}

export interface RoomIndicatorDefinition {
	isOccupied: boolean
}

// DEFAULTS
export const defaultRoomOccupancyDefinition: RoomOccupancyDefinition = {
	isPilotConnected: false,
	isPassengerConnected: false,
}

export const defaultRoomCardDefinition: RoomCardDefinition = {
	heading: '',
	imageUrl: '',
	roomUrl: '',
	alt: '',
	occupancy: defaultRoomOccupancyDefinition,
    isDisabled: false
}

export const defaultRoomIndicatorDefinition: RoomIndicatorDefinition = {
	isOccupied: false,
}
