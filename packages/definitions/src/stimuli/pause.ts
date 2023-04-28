export const PauseDefinitionKey = 'PAUSE'

export interface PauseDefinition {
	isPaused: boolean
}

// DEFAULTS
export const defaultPauseDefinition: PauseDefinition = {
	isPaused: false,
}
