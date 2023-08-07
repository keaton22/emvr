import { ConnectionChannelKeyDefinition } from '~/definitions/connection/_connection'
import { ClientNounDefinition } from './../pusherApi/message'

// TYPES
export const OccupancyKey = 'OCCUPANCY'
export type OccupancyKeyDefinition = typeof OccupancyKey
export const OccupancyHomeChannelKey = 'presence-occupancy'
// create a type union of all possible occupancy / room channel names
export type OccupancyChannelKeyDefinition = typeof OccupancyHomeChannelKey | ConnectionChannelKeyDefinition
export interface OccupancyDefinition {
	id: string
	isPilotConnected: boolean
	isPassengerConnected: boolean
}
export interface User {
	id: string
	type: ClientNounDefinition
	socket_id: string
}

// DEFAULTS
export const defaultOccupancyDefinition: OccupancyDefinition = {
	id: '',
	isPilotConnected: false,
	isPassengerConnected: false,
}
