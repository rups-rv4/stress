import { Icon, type IconProps } from "./Icon";

export function BookIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" />
			<path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20v5H6.5A2.5 2.5 0 0 1 4 18.5Z" />
			<path d="M8 7h8M8 10.5h6" />
		</Icon>
	);
}
