// Pressing goes back to the normal colour, which globals.css then darkens. The hover colour is lighter.
const variants = {
  solid: "bg-solid text-white not-disabled:hover:bg-solid-hover not-disabled:hover:text-on-solid-hover not-disabled:active:bg-solid not-disabled:active:text-white",
  outline: "border border-forest text-forest not-disabled:hover:border-solid not-disabled:hover:bg-solid not-disabled:hover:text-white",
  light: "bg-[#f7f6ef] text-[#31563c] not-disabled:hover:bg-[#e5ebdd]",
};

type Variant = keyof typeof variants;

/** Shared by buttons and by links that look like buttons. */
export const buttonClass = (variant: Variant = "solid", className = "px-6") =>
  `inline-flex h-11 items-center justify-center rounded-sm text-sm font-semibold tracking-[0.1px] transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant]} ${className}`;

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant };

export default function Button({ variant, type = "button", className = "", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, `px-6 ${className}`)} {...props} />;
}
