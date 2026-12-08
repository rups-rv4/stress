import { openmoji } from "../../data/images";
import type { GrammarHint } from "../../models/grammar";

interface GrammarHintCardProps {
	hint: GrammarHint;
	label?: string;
}

function GrammarHintCard({ hint, label }: GrammarHintCardProps) {
	return (
		<section className="lesson__rule">
			<img src={openmoji("1F4A1")} alt="" width={48} height={48} />
			<div>
				<h2 className="lesson__rule-title">
					{label ? `${label}: ${hint.titleSl}` : hint.titleSl}
				</h2>
				<p className="lesson__rule-text">{hint.explanationSl}</p>
				{hint.rows && (
					<table className="lesson__rule-table">
						<tbody>
							{hint.rows.map((row) => (
								<tr key={row.pattern}>
									<td>{row.label}</td>
									<td>
										<b>{row.pattern}</b>
									</td>
									<td className="lesson__rule-example">
										{row.example}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				)}
			</div>
		</section>
	);
}

export default GrammarHintCard;
