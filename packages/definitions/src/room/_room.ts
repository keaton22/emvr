import { ClientNounDefinition } from '../webSocketsApi/message'

// TYPES
export interface OccupantDefinition {
	id: string
	type: ClientNounDefinition
}
export interface RoomDefinition {
	id: string
	connectedPilotId: string | null
	connectedPassengerId: string | null
}

// DEFAULTS
export const defaultRoomDefinition: RoomDefinition = {
	id: '',
	connectedPilotId: null,
	connectedPassengerId: null,
}
