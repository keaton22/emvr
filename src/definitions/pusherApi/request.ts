import { ConnectionChannelKeyDefinition } from '~/definitions/connection/_connection'
import { OccupancyChannelKeyDefinition } from '~/definitions/occupancy/_occupancy'
import { ClientNounDefinition } from '~/definitions/pusherApi/message'

// TYPES
export interface RequestBodyDefinition {
	socket_id: string
	channel_name: ConnectionChannelKeyDefinition
}
export interface OccupancyRequestPayloadDefinition {
	roomId: OccupancyChannelKeyDefinition
	userType: ClientNounDefinition
}
export interface OccupancyRequestBodyDefinition extends RequestBodyDefinition, OccupancyRequestPayloadDefinition {}
export interface ConnectionRequestBodyDefinition extends RequestBodyDefinition {}
export interface PresenceChannelMemberUpdateDefinition {
	info: OccupancyRequestPayloadDefinition
}

export interface PresenceChannelResponseDefinition {
	members: Record<string, OccupancyRequestPayloadDefinition>
}

// DEFAULTS
