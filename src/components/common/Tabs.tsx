import { useRef } from 'react'
import { useTab, useTabList, useTabPanel, useFocusRing } from 'react-aria'
import { useTabListState } from 'react-stately'
import { TabAria } from 'react-aria'

import { TabDefinition, TabPanelDefinition, TabsDefinition } from '~/definitions/layout/tabs'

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
				className={`w-full cursor-pointer rounded-full bg-emvr-gray-100 px-8 py-4 text-center font-poppins text-base font-semibold uppercase tracking-widest text-emvr-gray-400 focus:outline-none 
				${isSelected ? 'text-emvr-green-500 shadow-emvr-inner-shadow' : 'shadow-emvr-box-shadow hover:text-emvr-green-300'}`}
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
		<div className="tabs">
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
