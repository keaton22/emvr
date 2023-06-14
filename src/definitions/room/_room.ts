import { ClientNounDefinition } from '../webSocketsApi/message'

// TYPES
export interface OccupantDefinition {
	id: string
	type: ClientNounDefinition
}
export interface RoomDefinition {
	id: string
	connectedPilotId: number | null
	connectedPassengerId: number | null
}

// DEFAULTS
export const defaultRoomDefinition: RoomDefinition = {
	id: '',
	connectedPilotId: null,
	connectedPassengerId: null,
}
