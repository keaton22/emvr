import { StimuliDefinition } from '../stimuli/_stimuli'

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
}

// DEFAULTS
