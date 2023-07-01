import { SenderNounDefinition } from '~/definitions/pusherApi/message'

// TYPES
export const OccupancyKey = 'OCCUPANCY'
export type OccupancyKeyDefinition = typeof OccupancyKey
export interface OccupancyDefinition {
	id: string
	isPilotConnected: boolean
	isPassengerConnected: boolean
}

export interface RoomConnectionData {
    connectedPilotId?: string | null,
    connectedPassengerId?: string | null,
}

export interface User {
	id: string
	sender: SenderNounDefinition
}

// DEFAULTS
export const defaultOccupancyDefinition: OccupancyDefinition = {
	id: '',
	isPilotConnected: false,
	isPassengerConnected: false,
}
