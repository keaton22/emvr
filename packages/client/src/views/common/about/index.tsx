import * as accordion from '@zag-js/accordion'
import { useMachine, normalizeProps } from '@zag-js/react'
import { Item } from 'react-stately'
import clsx from 'clsx'
import Tabs from './Tabs'
import { InfoCard } from '../../../components/common/infoCard'
import { Input } from '../../../components/common/Input'
import { Textarea } from '~/components/common/Textarea'
import { Button } from '../../../components/common/Button'
import { fetchJson } from '~/utils'
import { AboutJsonDefinition } from '@definitions/layout/aboutJson'

const aboutData: AboutJsonDefinition[] = await fetchJson('src/assets/data/aboutData.json')
const whatIsData: AboutJsonDefinition[] = await fetchJson('src/assets/data/whatIsData.json')

export default function About() {
	const [state, send] = useMachine(accordion.machine({ id: 'accordion', collapsible: true, value: 'About EMVR' }))
	const api = accordion.connect(state, send, normalizeProps)
	const accordionStructure = [{ title: 'About EMVR' }, { title: 'What is EMDR?' }, { title: 'Contact' }]

	return (
		<>
			<div className="block w-full md:hidden">
				<>
					<div
						{...api.rootProps}
						className="flex w-full flex-col items-center gap-4"
					>
						{accordionStructure.map((item, index) => {
							const { isOpen } = api.getItemState({ value: item.title })

							const buttonStyles = clsx(
								'text-emvr-gray-400 font-poppins bg-emvr-gray-100 hover:bg-emvr-gray-50 transition-colors relative w-full rounded-full px-6 py-4 text-xl font-semibold uppercase tracking-widest focus-within:outline-none',
								isOpen ? 'shadow-emvr-inner-shadow' : 'shadow-emvr-box-shadow'
							)
							return (
								<>
									<div
										{...api.getItemProps({ value: item.title })}
										key={item.title}
										className="flex w-full flex-col items-center gap-4"
									>
										<h3 className="w-full">
											<button
												{...api.getTriggerProps({ value: item.title })}
												className={buttonStyles}
											>
												{item.title}
												<span className="text-emvr-green-400 absolute right-0 mr-6">
													{isOpen ? '-' : '+'}
												</span>
											</button>
										</h3>
										<div
											{...api.getContentProps({ value: item.title })}
											className="w-full"
										>
											<div className="flex flex-col gap-2">
												{index === 0 ? (
													aboutData.map((item) => (
														<InfoCard
															imageUrl={item.imageUrl}
															heading={item.title}
															text={item.body}
														/>
													))
												) : index === 1 ? (
													whatIsData.map((item) => (
														<InfoCard
															imageUrl={item.imageUrl}
															heading={item.title}
															text={item.body}
														/>
													))
												) : index === 2 ? (
													<div className="bg-emvr-gray-100 shadow-emvr-box-shadow rounded-3xl p-7">
														<div>
															<form action="">
																<Input
																	label="name"
																	placeholder="Name"
																/>
																<Input
																	label="email"
																	placeholder="Email"
																/>
																<Textarea
																	label="message"
																	placeholder="Message"
																/>
																<Button
																	intent={'primary'}
																	size={'small'}
																>
																	send
																</Button>
															</form>
														</div>
													</div>
												) : (
													''
												)}
											</div>
										</div>
										{/* content div */}
									</div>
									{/* item div */}
								</>
							)
						})}
						{/* end of map */}
					</div>
					{/* root div */}
				</>
			</div>
			{/* end of accordion div */}

			<div className="hidden w-full md:block">
				<>
					<Tabs aria-label="about emVR">
						<Item
							key="aboutEmvr"
							title="About EMVR"
						>
							<div className="bg-emvr-gray-100 shadow-emvr-box-shadow mt-8 grid grid-cols-3 gap-7 rounded-3xl p-7">
								{aboutData.map((item, index) => {
									return (
										<InfoCard
											key={index}
											imageUrl={item.imageUrl}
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
							<div className="bg-emvr-gray-100 shadow-emvr-box-shadow mt-8 grid grid-cols-3 gap-7 rounded-3xl p-7">
								{whatIsData.map((item, index) => {
									return (
										<InfoCard
											key={index}
											imageUrl={item.imageUrl}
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
							<div className="bg-emvr-gray-100 shadow-emvr-box-shadow rounded-3xl p-7">
								<div>
									<form action="">
										<Input
											label="name"
											placeholder="Name"
										/>
										<Input
											label="email"
											placeholder="Email"
										/>
										<Textarea
											label="message"
											placeholder="Message"
										/>
										<Button
											intent={'primary'}
											size={'large'}
										>
											send
										</Button>
									</form>
								</div>
							</div>
						</Item>
					</Tabs>
				</>
			</div>
			{/* end of tablist */}
		</>
	)
}
