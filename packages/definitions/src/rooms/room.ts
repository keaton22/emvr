// TYPES
export const RoomKey = 'ROOM'
export type RoomKeyDefinition = typeof RoomKey
export interface RoomDefinition {
	id: string
	isPilotConnected: boolean
	isPassengerConnected: boolean
}

// DEFAULTS
export const defaultRoomDefinition: RoomDefinition = {
	id: '',
	isPilotConnected: false,
	isPassengerConnected: false,
}
