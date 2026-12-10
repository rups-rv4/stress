import { Icon, type IconProps } from "./Icon";

export function TrophyIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
			<path d="M8 5H5v2a3 3 0 0 0 3 3M16 5h3v2a3 3 0 0 1-3 3" />
			<path d="M12 13v4M8.5 20h7M10 17h4v3h-4z" />
		</Icon>
	);
}
