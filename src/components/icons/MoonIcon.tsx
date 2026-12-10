import { Icon, type IconProps } from "./Icon";

export function MoonIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
		</Icon>
	);
}
