import { StimuliDefinition } from '../stimuli/_stimuli'
import { PauseDefinition } from '../stimuli/pause'

// TYPES
export interface MessageDefinition {
	sender: Noun
	recipient: Noun
	action: Verb
    roomId?: string
	payload: StimuliDefinition
}

export interface PauseMessageDefinition {
	sender: Noun
	recipient: Noun
	action: Verb
	payload: PauseDefinition
}

// DEFAULTS
export type Noun = 'PILOT' | 'SERVER' | 'PASSENGER'
export type Verb = 'REQUEST' | 'RESPOND'
