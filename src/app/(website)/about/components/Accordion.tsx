'use client'
import * as accordion from '@radix-ui/react-accordion'
import { AccordionItemProps, AccordionTriggerProps, AccordionContentProps } from '@radix-ui/react-accordion'
import { forwardRef, Ref } from 'react'
import PanelContent from './PanelContent'
import { emdrData, emvrData, howItWorksData } from '../data'

type ItemRefDefinition = Ref<HTMLDivElement>
type TriggerRefDefinition = Ref<HTMLButtonElement>

const accordionStructure = [
	{ title: 'About emVR™', content: <PanelContent data={emvrData} /> },
	{ title: 'What is EMDR?', content: <PanelContent data={emdrData} /> },
	{ title: 'How it Works', content: <PanelContent data={howItWorksData} /> },
]

export default function Accordion() {
	return (
		<accordion.Root
			type={'single'}
			defaultValue="item-1"
			collapsible
		>
			{accordionStructure.map((item, index) => {
				return (
					<AccordionItem
						key={item.title}
						value={`item-${index + 1}`}
					>
						<AccordionTrigger>{item.title}</AccordionTrigger>
						<AccordionContent>{item.content}</AccordionContent>
					</AccordionItem>
				)
			})}
		</accordion.Root>
	)
}

const AccordionItem = forwardRef(function AccordionItem(
	{ children, className, ...props }: AccordionItemProps,
	forwardedRef: ItemRefDefinition
) {
	return (
		<accordion.Item
			{...props}
			ref={forwardedRef}
		>
			{children}
		</accordion.Item>
	)
})

const AccordionTrigger = forwardRef(function AccordionTrigger(
	{ children, className, ...props }: AccordionTriggerProps,
	forwardedRef: TriggerRefDefinition
) {
	return (
		<accordion.Header className="flex">
			<accordion.Trigger
				{...props}
				ref={forwardedRef}
				className="group relative mb-4 w-full rounded-full bg-emvr-gray-100 px-6 py-4 font-poppins text-xl font-semibold uppercase tracking-widest text-emvr-gray-400 shadow-emvr-box-shadow transition-colors focus-within:outline-none hover:bg-emvr-gray-50 data-[state=open]:shadow-emvr-inner-shadow"
			>
				{children}
				<span className="trasition-all absolute right-0 top-1/2 mr-6 -translate-y-2/4 text-2xl font-bold text-emvr-green-400 duration-1000 group-data-[state=open]:hidden">
					+
				</span>
				<span className="trasition-all absolute right-0 top-1/2 mr-6 hidden -translate-y-2/4 text-2xl font-bold text-emvr-green-400 duration-1000 group-data-[state=open]:block">
					-
				</span>
			</accordion.Trigger>
		</accordion.Header>
	)
})

const AccordionContent = forwardRef(function AccordionContent(
	{ children, className, ...props }: AccordionContentProps,
	forwardedRef: ItemRefDefinition
) {
	return (
		<accordion.Content
			{...props}
			ref={forwardedRef}
			className="mb-4 overflow-hidden data-[state=closed]:animate-slideUp data-[state=open]:animate-slideDown"
		>
			<div>{children}</div>
		</accordion.Content>
	)
})
