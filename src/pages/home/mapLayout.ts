export interface MapPoint {
	x: number;
	y: number;
}

export interface MapLayout {
	width: number;
	height: number;
	nodes: MapPoint[];
	route: MapPoint[]; // središča lekcij in točke zavojev med vrsticami
	nodeRoute: number[]; // indeks lekcije v seznamu route
}

// Pot teče kot kača: prva vrstica levo-desno, druga nazaj, tretja spet desno
// pinIndex je lekcija z oznako "Tukaj si", v prvi vrstici potrebuje prostor nad sabo
export function getMapLayout(
	count: number,
	perRow: number,
	pinIndex: number,
): MapLayout {
	const wide = perRow > 3;
	const column = wide ? 160 : 120;
	const rowHeight = wide ? 190 : 195;
	const marginX = wide ? 140 : 100;
	const top = pinIndex < perRow ? (wide ? 130 : 120) : 60;
	const rows = Math.ceil(count / perRow);
	const nodes: MapPoint[] = [];
	const route: MapPoint[] = [];
	const nodeRoute: number[] = [];

	for (let i = 0; i < count; i++) {
		const row = Math.floor(i / perRow);
		const inRow = i % perRow;
		const forward = row % 2 === 0;
		const columnIndex = forward ? inRow : perRow - 1 - inRow;
		const point = {
			x: marginX + columnIndex * column,
			y: top + row * rowHeight + (inRow % 2 === 0 ? -12 : 12),
		};
		nodes.push(point);
		route.push(point);
		nodeRoute.push(route.length - 1);
		if (inRow === perRow - 1 && i < count - 1) {
			route.push({
				x: point.x + (forward ? 1 : -1) * column * 0.55,
				y: top + row * rowHeight + rowHeight / 2,
			});
		}
	}

	return {
		width: marginX * 2 + column * (perRow - 1),
		height: top + (rows - 1) * rowHeight + 90,
		nodes,
		route,
		nodeRoute,
	};
}

// Gladka krivulja skozi točke (Catmull-Rom, pretvorjen v Bezierjeve krivulje)
export function smoothPath(points: MapPoint[]): string {
	if (points.length === 0) return "";
	const at = (i: number) =>
		points[Math.max(0, Math.min(points.length - 1, i))];
	let path = `M ${points[0].x} ${points[0].y}`;
	for (let i = 0; i < points.length - 1; i++) {
		const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
		const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
		const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
		path += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
	}
	return path;
}
