import * as accordion from '@zag-js/accordion'
import { useMachine, normalizeProps } from '@zag-js/react'
import clsx from 'clsx'
import { InfoCard } from '../../../components/common/infoCard'
import { Input } from '../../../components/common/Input'
import { Textarea } from '~/components/common/Textarea'
import { Button } from '../../../components/common/Button'
import { fetchJson } from '~/utils'
import { AboutJsonDefinition } from '@definitions/layout/aboutJson'

const aboutData: AboutJsonDefinition[] = await fetchJson('src/assets/data/aboutData.json')
const whatIsData: AboutJsonDefinition[] = await fetchJson('src/assets/data/whatIsData.json')

export function Accordion() {
	const [state, send] = useMachine(accordion.machine({ id: 'accordion', collapsible: true, value: 'About EMVR' }))
	const api = accordion.connect(state, send, normalizeProps)

	const btn = (
		<button className="text-emvr-gray-400 font-poppins bg-emvr-gray-100 hover:bg-emvr-gray-50 transistion-colors relative w-80 rounded-full px-6 py-4 text-xl font-semibold uppercase tracking-widest transition-shadow focus-within:outline-none"></button>
	)

	const structure = [{ title: 'About EMVR' }, { title: 'What is EMDR?' }, { title: 'Contact' }]

	return (
		<>
			<div
				{...api.rootProps}
				className="flex w-full flex-col items-center gap-4"
			>
				{structure.map((item, index) => {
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
								className="flex w-full max-w-xs flex-col items-center gap-4"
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
	)
}
