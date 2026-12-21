
import { ReactNode } from "react";

type TypographyProps = {
  children: ReactNode;
  variant?:
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "text"
  | "caption"
  | "small";
  className?: string;
};

const styles = {
  display:
    "font-headline text-[clamp(2.5rem,3.6vw,2.75rem)] font-semibold leading-[1.2] tracking-[-3%] text-black-100",

  h1:
    "font-headline text-[clamp(1.75rem,2.5vw,2rem)] font-semibold leading-[1.2] tracking-[-1%] text-black-100",

  h2:
    "font-headline text-[clamp(1.375rem,1.9vw,1.5rem)] font-medium leading-[1.25] tracking-[-1%] text-black-100",

  h3:
    "font-headline text-[clamp(0.9375rem,1.4vw,1rem)] font-medium leading-[1.4] tracking-[-1%] text-black-60",

  text:
    "font-satoshi text-[clamp(0.8125rem,1.2vw,0.875rem)] font-medium leading-[1.2] tracking-[-1%] text-black-60",

  caption:
    "font-headline text-[clamp(0.8125rem,1.1vw,0.875rem)] font-normal leading-[1.43] tracking-[-1%] text-black-60",

  small:
    "font-satoshi text-[clamp(0.6875rem,0.9vw,0.75rem)] font-normal leading-[1.4] tracking-[-1%] text-black-40",
};

export default function Typography({
  children,
  variant = "text",
  className = "",
}: TypographyProps) {
  return (
    <span className={`${styles[variant]} ${className}`}>
      {children}
    </span>
  );
}
