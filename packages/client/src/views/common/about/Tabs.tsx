import { useRef } from 'react'
import { useTab, useTabList, useTabPanel, useFocusRing } from 'react-aria'
import { useTabListState } from 'react-stately'
import { TabAria } from 'react-aria'

import { TabDefinition, TabPanelDefinition, TabsDefinition } from '@definitions/layout/tabs'

function Tab({ item, state }: TabDefinition) {
	const { key, rendered } = item
	const ref = useRef(null)
	const { tabProps, isSelected }: TabAria = useTab({ key }, state, ref)
	const { isFocusVisible, focusProps } = useFocusRing()

	return (
		<div className="relative w-1/2">
			<div
				{...tabProps}
				{...focusProps}
				ref={ref}
				className={`bg-emvr-gray-100 text-emvr-gray-400 font-poppins w-full cursor-pointer rounded-full px-8 py-4 text-center text-base font-semibold uppercase tracking-widest transition-colors hover:bg-gray-50 focus:outline-none
				${isSelected ? 'text-emvr-green-500 shadow-emvr-inner-shadow' : 'hover:text-emvr-green-300 shadow-emvr-box-shadow'}`}
			>
				{isFocusVisible ? (
					<div className="absolute left-0 top-0 h-full w-full rounded-full ring ring-yellow-600 ring-offset-2"></div>
				) : null}
				{rendered}
			</div>
		</div>
	)
}

function TabPanel({ state, ...props }: TabPanelDefinition) {
	let ref = useRef(null)
	let { tabPanelProps } = useTabPanel(props, state, ref)

	return (
		<div
			{...tabPanelProps}
			ref={ref}
		>
			{state.selectedItem?.props.children}
		</div>
	)
}

export default function Tabs(props: TabsDefinition) {
	let state = useTabListState(props)
	let ref = useRef(null)
	let { tabListProps } = useTabList(props, state, ref)

	return (
		<div className="tabs w-full">
			<div
				{...tabListProps}
				ref={ref}
				className="mb-8 flex flex-row gap-8"
			>
				{[...state.collection].map((item) => (
					<Tab
						key={item.key}
						item={item}
						state={state}
					/>
				))}
			</div>
			<TabPanel
				key={state.selectedItem?.key}
				state={state}
			/>
		</div>
	)
}
