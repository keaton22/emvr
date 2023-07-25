'use client'
import * as accordion from '@radix-ui/react-accordion'
import {
	AccordionItemProps,
	AccordionTriggerProps,
	AccordionContentProps,
	AccordionSingleProps,
	AccordionMultipleProps,
} from '@radix-ui/react-accordion'
import { forwardRef, Ref } from 'react'

type ItemRef = Ref<HTMLDivElement> | undefined
type TriggerRef = Ref<HTMLButtonElement> | undefined

export default function Accordion() {
	return (
		<accordion.Root
			type={'single'}
			defaultValue="item-1"
			collapsible
		>
			<AccordionItem value="item-1">
				<AccordionTrigger>Is it accessible?</AccordionTrigger>
				<AccordionContent>Yes. It adheres to the WAI-ARIA design pattern.</AccordionContent>
			</AccordionItem>

			<AccordionItem value="item-2">
				<AccordionTrigger>Is it unstyled?</AccordionTrigger>
				<AccordionContent>
					Yes. It's unstyled by default, giving you freedom over the look and feel.
				</AccordionContent>
			</AccordionItem>

			<AccordionItem value="item-3">
				<AccordionTrigger>Can it be animated?</AccordionTrigger>
				<AccordionContent>Yes! You can animate the Accordion with CSS or JavaScript.</AccordionContent>
			</AccordionItem>
		</accordion.Root>
	)
}

const AccordionItem = forwardRef(({ children, className, ...props }: AccordionItemProps, forwardedRef: ItemRef) => (
	<accordion.Item
		{...props}
		ref={forwardedRef}
	>
		{children}
	</accordion.Item>
))

const AccordionTrigger = forwardRef(
	({ children, className, ...props }: AccordionTriggerProps, forwardedRef: TriggerRef) => (
		<accordion.Header className="flex">
			<accordion.Trigger
				{...props}
				ref={forwardedRef}
			>
				{children}
			</accordion.Trigger>
		</accordion.Header>
	)
)

const AccordionContent = forwardRef(
	({ children, className, ...props }: AccordionContentProps, forwardedRef: ItemRef) => (
		<accordion.Content
			{...props}
			ref={forwardedRef}
		>
			<div>{children}</div>
		</accordion.Content>
	)
)
