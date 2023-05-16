import { AriaTabs } from './AriaTabs'
import { Item } from 'react-stately'
import { Input } from '~/components/layout/input/Input'
import { Textarea } from '~/components/layout/input/Textarea'
import { Button } from '~/components/layout/button/Button'
import { InfoCard } from '~/components/layout/card/infoCard/infoCard'
import { fetchJson } from '~/utils'
import { AboutJsonDefinition } from '@definitions/layout/aboutJson'

const aboutData: AboutJsonDefinition[] = await fetchJson('src/assets/data/aboutData.json')

const whatIsData: AboutJsonDefinition[] = await fetchJson('src/assets/data/whatIsData.json')

export function Tabs() {
	return (
		<>
			<AriaTabs aria-label="about emVR">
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
			</AriaTabs>
		</>
	)
}
