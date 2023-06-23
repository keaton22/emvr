'use client'
import * as accordion from '@zag-js/accordion'
import { useMachine, normalizeProps } from '@zag-js/react'
import { Item } from 'react-stately'
import clsx from 'clsx'
import Tabs from '~/components/common/Tabs'
import InfoCard from '~/components/common/card/infoCard/InfoCard'
import { emdrData, emvrData } from './data'

export default function AboutPage() {
	const [state, send] = useMachine(accordion.machine({ id: 'accordion', collapsible: true, value: 'About EMVR' }))
	const api = accordion.connect(state, send, normalizeProps)
	const accordionStructure = [{ title: 'About EMVR' }, { title: 'What is EMDR?' }, { title: 'Contact' }]

	return (
		<>
			<div className="top-level block w-full lg:hidden">
				<div
					{...api.rootProps}
					className="accordion-parent flex w-full flex-col items-center gap-4"
				>
					{accordionStructure.map((item, index) => {
						const { isOpen } = api.getItemState({ value: item.title })

						const buttonStyles = clsx(
							'text-emvr-gray-400 font-poppins bg-emvr-gray-100 hover:bg-emvr-gray-50 transition-colors relative w-full rounded-full px-6 py-4 text-xl font-semibold uppercase tracking-widest focus-within:outline-none',
							isOpen ? 'shadow-emvr-inner-shadow' : 'shadow-emvr-box-shadow'
						)
						return (
							<div
								{...api.getItemProps({ value: item.title })}
								key={item.title}
								className="accordion-child flex w-full flex-col items-center gap-4"
							>
								<h3 className="w-full">
									<button
										{...api.getTriggerProps({ value: item.title })}
										className={buttonStyles}
									>
										{item.title}
										<span className="absolute right-0 mr-6 text-emvr-green-400">
											{isOpen ? '-' : '+'}
										</span>
									</button>
									<div
										{...api.getContentProps({ value: item.title })}
										className="w-full"
									>
										TESTING
										{/* <div className="flex flex-col gap-2">
											{index === 0 ? (
												emvrData.map((item) => (
													<InfoCard
														key={item.id}
														id={item.id}
														imageUrl={item.imageUrl}
														alt={item.alt}
														heading={item.title}
														text={item.body}
													/>
												))
											) : index === 1 ? (
												emdrData.map((item) => (
													<InfoCard
														id={item.id}
														imageUrl={item.imageUrl}
														alt={item.alt}
														heading={item.title}
														text={item.body}
													/>
												))
											) : index === 2 ? (
												<div className="rounded-3xl bg-emvr-gray-100 p-7 shadow-emvr-box-shadow">
													<div>contact us</div>
												</div>
											) : (
												''
											)}
										</div> */}
									</div>
								</h3>
							</div>
							// <div
							// 	{...api.getItemProps({ value: item.title })}
							// 	key={item.title}
							// 	className="accordion-child flex w-full flex-col items-center gap-4"
							// >
							// 	<h3
							// 		className="w-full"
							// 		// key={index}
							// 	>
							// 		<button
							// 			{...api.getTriggerProps({ value: item.title })}
							// 			// className={buttonStyles}
							// 			// key={item.title}
							// 		>
							// 			{item.title}
							// 			<span
							// 				className="absolute right-0 mr-6 text-emvr-green-400"
							// 				// key={item.title}
							// 			>
							// 				{isOpen ? '-' : '+'}
							// 			</span>
							// 		</button>
							// 	</h3>
							// 	<div
							// 		{...api.getContentProps({ value: item.title })}
							// 		className="w-full"
							// 	>
							// 		<div className="flex flex-col gap-2">
							// 				{index === 0 ? (
							// 					emvrData.map((item) => (
							// 						<InfoCard
							// 							id={item.id}
							// 							imageUrl={item.imageUrl}
							// 							alt={item.alt}
							// 							heading={item.title}
							// 							text={item.body}
							// 						/>
							// 					))
							// 				) : index === 1 ? (
							// 					emdrData.map((item) => (
							// 						<InfoCard
							// 							id={item.id}
							// 							imageUrl={item.imageUrl}
							// 							alt={item.alt}
							// 							heading={item.title}
							// 							text={item.body}
							// 						/>
							// 					))
							// 				) : index === 2 ? (
							// 					<div className="rounded-3xl bg-emvr-gray-100 p-7 shadow-emvr-box-shadow">
							// 						<div>contact us</div>
							// 					</div>
							// 				) : (
							// 					''
							// 				)}
							// 			</div>
							// 	</div>
							// </div>
						)
					})}
				</div>
			</div>
			{/* end of accordion div */}

			{/* <div className="hidden w-full lg:block">
				<Tabs aria-label="about emVR">
					<Item
						key="aboutEmvr"
						title="About EMVR"
					>
						<div className="mt-8 grid grid-cols-3 gap-7 rounded-3xl bg-emvr-gray-100 p-7 shadow-emvr-box-shadow">
							{emvrData.map((item, index) => {
								return (
									<InfoCard
										id={item.id}
										imageUrl={item.imageUrl}
										alt={item.alt}
										heading={item.title}
										text={item.body}
									/>
								)
							})}
						</div>
					</Item>
					<Item
						key="whatIsEmdr"
						title="What Is EMDR"
					>
						<div className="mt-8 grid grid-cols-3 gap-7 rounded-3xl bg-emvr-gray-100 p-7 shadow-emvr-box-shadow">
							{emdrData.map((item, index) => {
								return (
									<InfoCard
										id={item.id}
										imageUrl={item.imageUrl}
										alt={item.alt}
										heading={item.title}
										text={item.body}
									/>
								)
							})}
						</div>
					</Item>
					<Item
						key="contact"
						title="Contact"
					>
						<div className="rounded-3xl bg-emvr-gray-100 p-7 shadow-emvr-box-shadow">
							<div>contact us</div>
						</div>
					</Item>
				</Tabs>
			</div> */}
			{/* end of tablist */}
		</>
	)
}
