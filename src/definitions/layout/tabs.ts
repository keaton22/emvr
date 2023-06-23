import { Key, ReactNode } from 'react'
import { AriaTabListOptions } from 'react-aria'
import { TabListState } from 'react-stately'

// TYPES
export interface ItemDefinition {
	key: Key
	rendered: ReactNode
}

export interface TabDefinition {
	id: number
	item: ItemDefinition
	state: TabListState<object>
}

export interface TabPanelDefinition {
	state: TabListState<object>
}

export interface TabsDefinition extends AriaTabListOptions<object> {
	'aria-label': string
	children: React.ReactElement[]
}

// DEFAULTS
