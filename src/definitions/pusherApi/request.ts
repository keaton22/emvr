import { ConnectionChannelKeyDefinition } from '~/definitions/connection/_connection'
import { OccupancyChannelKeyDefinition } from '~/definitions/occupancy/_occupancy'
import { ClientNounDefinition } from '~/definitions/pusherApi/message'

// TYPES
export interface RequestBodyDefinition {
	socket_id: string
	channel_name: ConnectionChannelKeyDefinition
}
export interface OccpuancyRequestPayloadDefinition {
	roomId: OccupancyChannelKeyDefinition
	userType: ClientNounDefinition
}
export interface OccupancyRequestBodyDefinition extends RequestBodyDefinition, OccpuancyRequestPayloadDefinition {}
export interface ConnectionRequestBodyDefinition extends RequestBodyDefinition {}
export interface PresenceChannelMemberUpdateDefinition {
	info: OccpuancyRequestPayloadDefinition
}

export interface PresenceChannelResponseDefinition {
	members: Record<string, OccpuancyRequestPayloadDefinition>
}

// DEFAULTS
