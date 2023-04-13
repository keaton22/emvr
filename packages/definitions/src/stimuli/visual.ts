import { StimuliDefinition } from './_stimuli'

// TYPES
export const VisualDefinitionKey = 'VISUAL'
export interface VisualDefinition extends StimuliDefinition {
	color: ColorOptionsDefinition
}
export type ColorOptionsDefinition = 'FF0000' | '00FF00' | '0000FF' | 'FFFF00' | 'A020F0'

// DEFAULTS
export const defaultVisualDefinition: VisualDefinition = {
	isDisabled: false,
	color: 'FF0000',
}
export const defaultVisualColorOptions: ColorOptionsDefinition[] = ['FF0000', '00FF00', '0000FF', 'FFFF00', 'A020F0']
