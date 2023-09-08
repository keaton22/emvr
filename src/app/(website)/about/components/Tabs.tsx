'use client'
import { useRef } from 'react'
import { useTab, useTabList, useTabPanel, useFocusRing, TabAria } from 'react-aria'
import { useTabListState, Item } from 'react-stately'
import { emvrData, emdrData, howItWorksData } from '../data'
import InfoCard from './InfoCard'
import { TabDefinition, TabPanelDefinition, TabStateNode, TabsDefinition } from '~/definitions/layout/tabs'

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
				className={`w-full cursor-pointer rounded-full bg-emvr-gray-100 px-8 py-4 text-center font-poppins text-base font-semibold tracking-widest text-emvr-gray-400 focus:outline-none 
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
	const ref = useRef(null)
	const { tabPanelProps } = useTabPanel(props, state, ref)
	const selectedItemProps = state.selectedItem?.props as TabStateNode

	return (
		<div
			{...tabPanelProps}
			ref={ref}
		>
			{selectedItemProps?.children}
		</div>
	)
}

function Tabs(props: TabsDefinition) {
	const state = useTabListState(props)
	const ref = useRef(null)
	const { tabListProps } = useTabList(props, state, ref)

	return (
		// outer container div
		<div>
			{/* tablist div */}
			<div
				{...tabListProps}
				ref={ref}
				className="mb-8 flex flex-row gap-8"
			>
				{[...state.collection].map((item) => (
					<Tab
						key={item.key}
						id={item.key}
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

export default function AboutTabs() {
	return (
		<div className="hidden w-full lg:block">
			{/* <SSRProvider> */}
			<Tabs
				aria-label="about emVR&trade;"
				id="tabs-1"
			>
				<Item title="ABOUT emVR&trade;">
					<div className="mt-8 grid grid-cols-3 gap-7 rounded-3xl bg-emvr-gray-100 p-7 shadow-emvr-box-shadow">
						{emvrData.map((item) => {
							return (
								<InfoCard
									key={item.id}
									id={item.id}
									imageUrl={item.imageUrl}
									alt={item.alt}
									heading={item.heading}
									body={item.body}
								/>
							)
						})}
					</div>
				</Item>
				<Item title="WHAT IS EMDR">
					<div className="mt-8 grid grid-cols-3 gap-7 rounded-3xl bg-emvr-gray-100 p-7 shadow-emvr-box-shadow">
						{emdrData.map((item) => {
							return (
								<InfoCard
									key={item.id}
									id={item.id}
									imageUrl={item.imageUrl}
									alt={item.alt}
									heading={item.heading}
									body={item.body}
								/>
							)
						})}
					</div>
				</Item>
				<Item title="HOW IT WORKS">
					<div className="mt-8 grid grid-cols-3 gap-7 rounded-3xl bg-emvr-gray-100 p-7 shadow-emvr-box-shadow">
						{howItWorksData.map((item) => {
							return (
								<InfoCard
									key={item.id}
									id={item.id}
									imageUrl={item.imageUrl}
									alt={item.alt}
									heading={item.heading}
									body={item.body}
								/>
							)
						})}
					</div>
				</Item>
			</Tabs>
			{/* </SSRProvider> */}
		</div>
	)
}
