/**
 * Atlas OS — Primitive Components Barrel Export
 *
 * All primitive UI components in a single import point.
 *
 * Usage:
 *   import { Button, Card, Input, Badge, ProgressBar } from '@design-system/components/primitives'
 */

export { Button } from "./Button";
export type { ButtonProps, ButtonVariant, ButtonSize } from "./Button";

export { CardCompound as Card } from "./Card";
export type { CardProps, CardVariant } from "./Card";

export { LinkedCard } from "./LinkedCard";
export type { LinkedCardProps } from "./LinkedCard";

export { Input } from "./Input";
export type { InputProps, InputSize } from "./Input";

export { Badge } from "./Badge";
export type { BadgeProps, BadgeVariant, BadgeSize } from "./Badge";

export { ProgressBar } from "./ProgressBar";
export type { ProgressBarProps, ProgressVariant } from "./ProgressBar";

export { Modal } from "./Modal";
export type { ModalProps } from "./Modal";