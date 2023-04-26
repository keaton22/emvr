import { StimuliDefinition } from '../stimuli/_stimuli'
import { RoomDefinition } from '../rooms/room'

// TYPES
export interface MessageDefinition {
	sender: Noun
	recipient: Noun
	action: Verb
    room: string | null
	payload: StimuliDefinition
}

export interface RoomRequestDefinition {
	sender: Noun
	recipient: Noun
	action: Verb
	payload: RoomDefinition
}

// DEFAULTS
export type Noun = 'PILOT' | 'SERVER' | 'PASSENGER' | 'USER'
export type Verb = 'REQUEST' | 'RESPOND'
