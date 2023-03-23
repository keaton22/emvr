import { StimuliDefinition } from './_stimuli'

// TYPES
export const VisualDefinitionKey = 'VISUAL'
export interface VisualDefinition extends StimuliDefinition {
	speed: number
	color: ColorOptionsDefinition
}
export type ColorOptionsDefinition = 'FF0000' | '00FF00' | '0000FF' | 'FFFF00' | 'A020F0'

// DEFAULTS
export const defaultVisualDefinition: VisualDefinition = {
	isEnabled: false,
	speed: 0.5,
	color: 'FF0000',
}
export const defaultVisualColorOptions: ColorOptionsDefinition[] = ['FF0000', '00FF00', '0000FF', 'FFFF00', 'A020F0']
