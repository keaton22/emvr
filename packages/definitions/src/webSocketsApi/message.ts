import { RoomDefinition, RoomKeyDefinition } from '../rooms/room'
import { StimuliKeyDefinition } from '../stimuli/_stimuli'
import { ConnectionKeyDefinition } from '../connection/_connection'
import { AudioDefinition, AudioKeyDefinition } from '../stimuli/audio'
import { VisualDefinition, VisualKeyDefinition } from '../stimuli/visual'
import { HapticDefinition, HapticKeyDefinition } from '../stimuli/haptic'
import { SpeedDefinition, SpeedKeyDefinition } from '../stimuli/speed'

// TYPES
export interface MessageDefinition {
	sender: Noun
	recipient: Noun
	action: Verb
    roomId?: string
	payload: StimuliDefinition
export type NounDefinition = 'PILOT' | 'SERVER' | 'PASSENGER'
export type DefaultVerbsDefinition = 'ERROR'
export type StimuliVerbDefinition = 'REQUEST' | 'RESPOND' | DefaultVerbsDefinition
export type ConnectionVerbDefinition = 'CONNECT' | 'DISCONNECT' | DefaultVerbsDefinition
export type RoomVerbDefinition = 'LIST' | DefaultVerbsDefinition
interface PayloadBaseDefinition {}
export interface StimuliPayloadDefinition<StimuliKey> extends PayloadBaseDefinition {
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
		: // else throw an error
		  never
}
export interface ConnectionPayloadDefinition extends PayloadBaseDefinition {
	roomId: string
}
export interface RoomPayloadDefinition extends PayloadBaseDefinition {
	// make this property optional so the client can omit it when requesting 'room' data
	// but the server can include it when passing the 'room' data back down to the client
	rooms: RoomDefinition[]
}

// DEFAULTS
