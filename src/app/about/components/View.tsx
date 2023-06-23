import Accordion from './Accordion'
import CardContent from './PanelContent'
import { emvrData } from '../data'

export function View() {
	return (
		<>
			<div className="block w-full lg:hidden">
				<Accordion />
			</div>
			<div className="hidden lg:block">Desktop</div>
		</>
	)
}
