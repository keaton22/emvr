import { useRef } from 'react'
import { useTreeState, TreeState } from '@react-stately/tree'
import { Item } from '@react-stately/collections'
import { useAccordion } from '@react-aria/accordion'
import { FocusRing } from '@react-aria/focus'
import { useHover } from '@react-aria/interactions'
import { mergeProps } from '@react-aria/utils'
import { AccordionItemAriaProps, useAccordionItem } from './useAccordionItem'
import { Node } from '@react-types/shared'
import { TreeProps } from 'react-stately'
import { fetchJson } from '~/utils'
import { AboutJsonDefinition } from '@definitions/layout/aboutJson'
import { InfoCard } from '../card/infoCard/infoCard'

const aboutData: AboutJsonDefinition[] = await fetchJson('src/assets/data/aboutData.json')
const whatIsData: AboutJsonDefinition[] = await fetchJson('src/assets/data/whatIsData.json')

interface AccordionItemDefinition extends AccordionItemAriaProps<object> {
	item: Node<object>
	state: TreeState<object>
}

function AccordionItem(props: AccordionItemDefinition) {
	const ref = useRef(null)
	let { state, item } = props
	const { buttonProps, regionProps } = useAccordionItem(props, state, ref)
	const isDisabled = state.disabledKeys.has(item.key)
	const isOpen = state.selectionManager.isSelected(item.key)

	return (
		<div className="accordion-item flex w-full flex-col items-center">
			{/* <h4 className="accordion-item--header w-full"> */}

			{/* <Button
				intent={'accorion'}
				size={'fullWidth'}
			> */}
			<FocusRing>
				<button
					{...mergeProps(buttonProps)}
					ref={ref}
					disabled={isDisabled}
					// intent={'accorion'}
					// size={'fullWidth'}
					className="text-emvr-gray-400
                    shadow-emvr-box-shadow
                    font-poppins
                    w-full
                    rounded-full
                    bg-white
                    px-6
                    py-4
                    text-xl
                    font-semibold
                    uppercase
                    tracking-widest
                    focus-within:outline-none"
				>
					{item.props.title}
				</button>
			</FocusRing>
			{/* </Button> */}
			{/* </h4> */}
			<div
				{...regionProps}
				style={isOpen ? { display: 'block' } : { display: 'none' }}
				className="w-full"
			>
				{item.props.children}
			</div>
		</div>
	)
}

function AriaAccordion(props: TreeProps<object>) {
	const ref = useRef(null)
	const state = useTreeState(props)
	const { accordionProps } = useAccordion(props, state, ref)

	return (
		<div
			ref={ref}
			{...accordionProps}
		>
			{[...state.collection].map((item) => (
				<AccordionItem
					key={item.key}
					item={item}
					state={state}
				/>
			))}
		</div>
	)
}

export function Accordion() {
	return (
		<div className="w-[300px]">
			<AriaAccordion selectionMode="single">
				<Item
					key="about"
					title="About EMVR"
				>
					<div className="">
						{aboutData.map((item) => (
							<InfoCard
								imageUrl={item.imageUrl}
								heading={item.title}
								text={item.body}
							/>
						))}
					</div>
				</Item>
				<Item
					key="whatIs"
					title="What Is EMDR"
				>
					<div>
						{whatIsData.map((item) => (
							<InfoCard
								imageUrl={item.imageUrl}
								heading={item.title}
								text={item.body}
							/>
						))}
					</div>
				</Item>
				<Item
					key="contact"
					title="Contact"
				>
					Contact Us
				</Item>
			</AriaAccordion>
		</div>
	)
}
