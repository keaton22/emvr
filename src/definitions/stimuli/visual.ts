import { StimuliBaseDefinition } from './_stimuli'

// TYPES
export const VisualKey = 'VISUAL'
export type VisualKeyDefinition = typeof VisualKey
export interface VisualDefinition extends StimuliBaseDefinition {
	color: ColorOptionsDefinition
}
export type ColorOptionsDefinition = 'FF0000' | '00FF00' | '0000FF' | 'FFFF00' | 'A020F0'

// DEFAULTS
export const defaultVisualDefinition: VisualDefinition = {
	isDisabled: true,
	color: '0000FF',
}
export const defaultVisualColorOptions: ColorOptionsDefinition[] = ['FF0000', '00FF00', '0000FF', 'FFFF00', 'A020F0']
