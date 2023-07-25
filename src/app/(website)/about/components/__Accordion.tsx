'use client'
import * as accordion from '@zag-js/accordion'
import { useMachine, normalizeProps } from '@zag-js/react'
import { forwardRef } from 'react'
import clsx from 'clsx'
import PanelContent from './PanelContent'
import { emdrData, emvrData } from '../data'
import Contact from './Contact'

const accordionStructure = [
	{ title: 'About EMVR', content: <PanelContent data={emvrData} /> },
	{ title: 'What is EMDR?', content: <PanelContent data={emdrData} /> },
	{ title: 'Contact', content: <Contact /> },
]

export default function Accordion() {
	const [state, send] = useMachine(accordion.machine({ id: '1', collapsible: true }))
	const api = accordion.connect(state, send, normalizeProps)

	return (
		<div
			{...api.rootProps}
			className="flex flex-col gap-4"
		>
			{accordionStructure.map((item) => {
				const { isOpen } = api.getItemState({ value: item.title })

				const buttonStyles = clsx(
					'text-emvr-gray-400 font-poppins bg-emvr-gray-100 hover:bg-emvr-gray-50 transition-colors relative w-full rounded-full px-6 py-4 text-xl font-semibold uppercase tracking-widest focus-within:outline-none',
					isOpen ? 'shadow-emvr-inner-shadow' : 'shadow-emvr-box-shadow'
				)
				return (
					<div
						key={item.title}
						{...api.getItemProps({ value: item.title })}
						className="accordion-child flex flex-col gap-4"
					>
						<h3 className="relative">
							<button
								{...api.getTriggerProps({ value: item.title })}
								className={buttonStyles}
							>
								{item.title}
								<span className="trasition-all absolute right-0 top-1/2 mr-6 -translate-y-2/4 text-2xl font-bold text-emvr-green-400 duration-1000">
									{isOpen ? '-' : '+'}
								</span>
							</button>
						</h3>
						<div {...api.getContentProps({ value: item.title })}>
							<div className="">{item.content}</div>
						</div>
					</div>
				)
			})}
		</div>
	)
}
