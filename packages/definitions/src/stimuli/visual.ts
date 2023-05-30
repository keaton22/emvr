import { StimuliDefinition } from './_stimuli'

// TYPES
export interface VisualDefinition extends StimuliDefinition {
export const VisualKey = 'VISUAL'
export type VisualKeyDefinition = typeof VisualKey
	color: ColorOptionsDefinition
}
export type ColorOptionsDefinition = 'FF0000' | '00FF00' | '0000FF' | 'FFFF00' | 'A020F0'

// DEFAULTS
export const defaultVisualDefinition: VisualDefinition = {
	isDisabled: true,
	color: '0000FF',
}
export const defaultVisualColorOptions: ColorOptionsDefinition[] = ['FF0000', '00FF00', '0000FF', 'FFFF00', 'A020F0']
