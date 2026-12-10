import type { SVGProps } from "react";
import "./Icon.css";

export interface IconProps extends SVGProps<SVGSVGElement> {
	size?: number;
}

// Skupna osnova za linijske ikone: enak viewBox, debelina črte in barva.
export function Icon({ size = 24, className, children, ...props }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			width={size}
			height={size}
			fill="none"
			stroke="currentColor"
			strokeWidth={1.8}
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className ? `icon ${className}` : "icon"}
			aria-hidden="true"
			focusable="false"
			{...props}
		>
			{children}
		</svg>
	);
}
