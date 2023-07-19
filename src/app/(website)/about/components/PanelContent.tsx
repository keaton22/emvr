import InfoCard from './InfoCard'
import { InfoCardDefinition } from '~/definitions/layout/infoCard'

interface Props {
	data: InfoCardDefinition[]
}

export default function PanelContent(props: Props) {
	return (
		<div className="flex flex-col gap-4">
			{props.data.map((item, index) => (
				<div key={index}>
					<InfoCard
						id={item.id}
						imageUrl={item.imageUrl}
						alt={item.alt}
						heading={item.heading}
						body={item.body}
					/>
				</div>
			))}
		</div>
	)
}
