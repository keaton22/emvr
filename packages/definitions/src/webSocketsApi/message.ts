import { StimuliDefinition } from '../stimuli/_stimuli'

// TYPES
export interface MessageDefinition {
	sender: Noun
	recipient: Noun
	action: Verb
	payload: StimuliDefinition
}

// DEFAULTS
export type Noun = 'PILOT' | 'SERVER' | 'PASSENGER'
export type Verb = 'REQUEST' | 'RESPOND'
