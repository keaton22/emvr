// TYPES
export const OccupancyKey = 'OCCUPANCY'
export type OccupancyKeyDefinition = typeof OccupancyKey
export interface OccupancyDefinition {
	id: string
	isPilotConnected: boolean
	isPassengerConnected: boolean
}

// DEFAULTS
export const defaultOccupancyDefinition: OccupancyDefinition = {
	id: '',
	isPilotConnected: false,
	isPassengerConnected: false,
}
