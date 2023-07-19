import { Metadata } from 'next'
import Accordion from './components/Accordion'
import AboutTabs from './components/Tabs'

export const metadata: Metadata = {
	title: 'About',
}

export default function AboutPage() {
	return (
		<>
			<div className="block w-full lg:hidden">
				<Accordion />
			</div>
			<div className="hidden lg:block">
				<AboutTabs />
			</div>
		</>
	)
}
