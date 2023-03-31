import React from 'react'
import { ControlDefinition } from './_control'

// TYPES
export interface ToggleDefintion extends ControlDefinition {
	value: boolean
	children?: React.ReactNode
	onChange: (isSelected: boolean) => void
}

// DEFAULTS
export const defaultToggleDefinition: ToggleDefintion = {
	name: undefined,
	value: false,
	onChange: (isSelected = false): void => {},
}
