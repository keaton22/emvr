import Accordion from './components/Accordion'
import AboutTabs from './components/Tabs'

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
