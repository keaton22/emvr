import { OccupancyDefinition, OccupancyKeyDefinition } from '~/definitions/occupancy/_occupancy'
import { StimuliKeyDefinition } from '~/definitions/stimuli/_stimuli'
import { ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { AudioDefinition, AudioKeyDefinition } from '~/definitions/stimuli/audio'
import { VisualDefinition, VisualKeyDefinition } from '~/definitions/stimuli/visual'
import { HapticDefinition, HapticKeyDefinition } from '~/definitions/stimuli/haptic'
import { SpeedDefinition, SpeedKeyDefinition } from '~/definitions/stimuli/speed'

// TYPES
export const ClientNouns = ['PILOT', 'PASSENGER', 'USER'] as const
// create a type union of 'client nouns' dynamically using the array above
export type ClientNounDefinition = (typeof ClientNouns)[number]
export type SenderNounDefinition = ClientNounDefinition | 'SERVER' | 'ALL_CLIENTS'
export type DefaultVerbsDefinition = 'ERROR'
export type StimuliVerbDefinition = 'REQUEST' | 'RESPOND' | DefaultVerbsDefinition
export type ConnectionVerbDefinition = 'CONNECT' | DefaultVerbsDefinition
export type OccupancyVerbDefinition = 'LIST' | DefaultVerbsDefinition
export interface MessageDefinition<MessageKey> {
	sender: SenderNounDefinition
	recipient: SenderNounDefinition
	// if this is a message related to 'stimuli'
	action: MessageKey extends StimuliKeyDefinition
		? // only allow 'stimuli' verbs
		  StimuliVerbDefinition
		: // if this is a message related to a user's 'connection' to a room
		MessageKey extends ConnectionKeyDefinition
		? // only allow 'connection' verbs
		  ConnectionVerbDefinition
		: // if this is a message related to the room's occupancy
		MessageKey extends OccupancyKeyDefinition
		? // only allow 'occupancy' verbs
		  OccupancyVerbDefinition
		: // else show a type error
		  never
	// if this is a message related to 'stimuli'
	payload: MessageKey extends StimuliKeyDefinition
		? // force the payload to a 'stimuli' payload
		  StimuliPayloadDefinition<MessageKey>
		: // if this is a message related to a user's 'connection' to a room
		MessageKey extends ConnectionKeyDefinition
		? // force the payload to a 'connection' payload
		  ConnectionPayloadDefinition
		: // if this is a message related to the room's occupancy
		MessageKey extends OccupancyKeyDefinition
		? // force the payload to a 'occupancy' payload
		  OccupancyPayloadDefinition
		: // else show a type error
		  never
}
interface PayloadBaseDefinition {}
export interface StimuliPayloadDefinition<StimuliKey> extends PayloadBaseDefinition {
	stimuliKey: StimuliKeyDefinition
	roomId: string
	// if this stimuli is related to 'audio'
	data: StimuliKey extends AudioKeyDefinition
		? // force the data to adhere to the format of the AudioDefinition
		  AudioDefinition
		: // if this stimuli is related to 'visual'
		StimuliKey extends VisualKeyDefinition
		? // force the data to adhere to the format of the VisualDefinition
		  VisualDefinition
		: // if this stimuli is related to 'haptic'
		StimuliKey extends HapticKeyDefinition
		? // force the data to adhere to the format of the HapticDefinition
		  HapticDefinition
		: // if this stimuli is related to 'speed'
		StimuliKey extends SpeedKeyDefinition
		? // force the data to adhere to the format of the SpeedDefinition
		  SpeedDefinition
		: // else show a type error
		  never
}
export interface ConnectionPayloadDefinition extends PayloadBaseDefinition {
	status?: number
	roomId: string
	clientId: string
}
export interface OccupancyPayloadDefinition extends PayloadBaseDefinition {
	// make this property optional so the client can omit it when requesting 'occupancy' data
	// but the server can include it when passing the 'occupancy' data back down to the client
	occupancy: OccupancyDefinition[]
}

// DEFAULTS
