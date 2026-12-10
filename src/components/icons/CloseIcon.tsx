import { Icon, type IconProps } from "./Icon";

export function CloseIcon(props: IconProps) {
	return (
		<Icon strokeWidth={2} {...props}>
			<path d="m6 6 12 12M18 6 6 18" />
		</Icon>
	);
}
