import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cx } from "../../lib/cx";
import { Icon, type IconName } from "./Icon";
import { Spinner } from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  block?: boolean;
  icon?: IconName;
  iconOnly?: boolean;
}

export function buttonClass({
  variant = "secondary",
  size = "md",
  block,
  iconOnly,
}: ButtonStyleProps): string {
  return cx(
    "btn",
    `btn--${variant}`,
    size === "sm" && "btn--sm",
    block && "btn--block",
    iconOnly && "btn--icon",
  );
}

function ButtonContent({
  icon,
  loading,
  children,
}: {
  icon?: IconName;
  loading?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      {loading ? <Spinner /> : icon && <Icon name={icon} />}
      {children}
    </>
  );
}

interface ButtonProps extends ButtonStyleProps, ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant,
  size,
  block,
  icon,
  iconOnly,
  loading = false,
  disabled,
  type = "button",
  className,
  children,
  ref,
  ...rest
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(buttonClass({ variant, size, block, iconOnly }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      <ButtonContent icon={icon} loading={loading}>
        {children}
      </ButtonContent>
    </button>
  );
}

interface ButtonLinkProps extends ButtonStyleProps, LinkProps {}

export function ButtonLink({
  variant,
  size,
  block,
  icon,
  iconOnly,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={cx(buttonClass({ variant, size, block, iconOnly }), className)} {...rest}>
      <ButtonContent icon={icon}>{children}</ButtonContent>
    </Link>
  );
}
