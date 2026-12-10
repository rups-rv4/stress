import { useRef, useState, type CSSProperties } from "react";
import { levels as levelData } from "../../data";
import { openmoji } from "../../data/images";
import type { LevelSummary } from "../../game/overview";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import type { LessonProgress } from "../../models/user";
import LessonDetails from "./LessonDetails";
import { getMapLayout, smoothPath, type MapPoint } from "./mapLayout";

interface CourseMapProps {
	levels: LevelSummary[];
	progress: Record<string, LessonProgress>;
	avatar: string;
	onOpen: (lessonId: string) => void;
}

const STATUS_TEXT = {
	done: "končana",
	current: "naslednja na vrsti",
	locked: "zaklenjena",
};

function MapStars({ count }: { count: number }) {
	return (
		<span className="map-stop__stars" aria-hidden="true">
			{[1, 2, 3].map((n) => (
				<span
					key={n}
					className={n <= count ? "star" : "star star--off"}
				>
					★
				</span>
			))}
		</span>
	);
}

// Klikljiv zemljevid celotne poti, izbrana lekcija se pokaže pod njim
function CourseMap({ levels, progress, avatar, onOpen }: CourseMapProps) {
	const narrow = useMediaQuery("(max-width: 620px)");
	const entries = levels.flatMap((level) => level.lessons);
	const currentIndex = entries.findIndex(
		(entry) => entry.status === "current",
	);
	const position = currentIndex === -1 ? entries.length - 1 : currentIndex;
	const [selectedId, setSelectedId] = useState(entries[position]?.lesson.id);
	const detailsRef = useRef<HTMLDivElement>(null);

	function select(lessonId: string) {
		setSelectedId(lessonId);
		requestAnimationFrame(() => {
			const details = detailsRef.current;
			if (!details) return;
			const box = details.getBoundingClientRect();
			const topBar =
				document.querySelector(".app-topbar")?.getBoundingClientRect()
					.bottom ?? 0;
			const bottomNav = document
				.querySelector(".app-nav")
				?.getBoundingClientRect();
			const bottom =
				bottomNav && bottomNav.top > window.innerHeight / 2
					? bottomNav.top
					: window.innerHeight;
			if (box.top >= Math.max(topBar, 0) && box.bottom <= bottom) return;
			const reduceMotion = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			details.scrollIntoView({
				behavior: reduceMotion ? "auto" : "smooth",
				block: "start",
			});
		});
	}

	const layout = getMapLayout(entries.length, narrow ? 3 : 6, position);
	const place = (point: MapPoint): CSSProperties => ({
		left: `${(point.x / layout.width) * 100}%`,
		top: `${(point.y / layout.height) * 100}%`,
	});
	const road = smoothPath(layout.route);
	const doneRoad =
		position > 0
			? smoothPath(layout.route.slice(0, layout.nodeRoute[position] + 1))
			: "";

	const selectedIndex = Math.max(
		0,
		entries.findIndex((entry) => entry.lesson.id === selectedId),
	);
	const selected = entries[selectedIndex];

	return (
		<div className="course-map">
			<div
				className="course-map__board"
				style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
			>
				<svg
					className="course-map__art"
					viewBox={`0 0 ${layout.width} ${layout.height}`}
					aria-hidden="true"
				>
					<path className="course-map__track" d={road} />
					{doneRoad && (
						<path className="course-map__walked" d={doneRoad} />
					)}
				</svg>

				{entries.map((entry, index) => {
					if (
						index > 0 &&
						entries[index - 1].lesson.level === entry.lesson.level
					) {
						return null;
					}
					const node = layout.nodes[index];
					const before =
						index === 0
							? { x: node.x - 110, y: node.y }
							: layout.route[layout.nodeRoute[index] - 1];
					const level = levelData.find(
						(l) => l.id === entry.lesson.level,
					);
					return (
						<span
							key={`level-${entry.lesson.level}`}
							className="course-map__milestone"
							style={place({
								x: (before.x + node.x) / 2,
								y: (before.y + node.y) / 2,
							})}
							title={`${entry.lesson.level}. ${level?.titleSl ?? ""}`}
							aria-hidden="true"
						>
							{entry.lesson.level}
						</span>
					);
				})}

				<ol className="course-map__stops" aria-label="Lekcije na poti">
					{entries.map((entry, index) => {
						const { lesson, status, stars } = entry;
						const isSelected = index === selectedIndex;
						return (
							<li
								key={lesson.id}
								className={`map-stop map-stop--${status}`}
								style={place(layout.nodes[index])}
							>
								<button
									type="button"
									data-ui-sound
									className={
										isSelected
											? "map-stop__node is-selected"
											: "map-stop__node"
									}
									aria-pressed={isSelected}
									aria-label={`${lesson.title}, ${STATUS_TEXT[status]}${status === "done" ? `, ${stars} od 3 zvezdic` : ""}`}
									onClick={() => select(lesson.id)}
								>
									<img src={lesson.icon} alt="" />
									{status === "locked" && (
										<span className="map-stop__lock">
											<img
												src={openmoji("1F512")}
												alt=""
											/>
										</span>
									)}
								</button>
								{status === "done" && (
									<MapStars count={stars} />
								)}
							</li>
						);
					})}
				</ol>

				<span
					className="map-pin"
					style={place(layout.nodes[position])}
					aria-hidden="true"
				>
					<img src={avatar} alt="" />
					<span>Tukaj si</span>
				</span>
			</div>

			<ul className="course-map__legend">
				{levels.map((summary) => {
					const level = levelData.find((l) => l.id === summary.level);
					return (
						<li key={summary.level}>
							<span
								className="course-map__legend-number"
								aria-hidden="true"
							>
								{summary.level}
							</span>
							<span className="course-map__legend-text">
								<span>{level?.titleSl}</span>
								<span className="course-map__legend-count">
									{summary.done} / {summary.lessons.length}
								</span>
							</span>
						</li>
					);
				})}
			</ul>

			<div ref={detailsRef} className="course-map__details">
				{selected && (
					<LessonDetails
						entry={selected}
						previous={entries[selectedIndex - 1]}
						progress={progress[selected.lesson.id]}
						onOpen={onOpen}
					/>
				)}
			</div>
		</div>
	);
}

export default CourseMap;
