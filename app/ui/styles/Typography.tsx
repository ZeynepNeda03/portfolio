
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
    "font-headline text-[clamp(1.65rem,2.3vw,1.85rem)] font-normal leading-[1.2] tracking-[-1%] text-black-100",

  h1:
    "font-headline text-[clamp(1.5rem,1.45rem+0.22vw,1.625rem)] font-normal leading-[1.25] tracking-[-1%] text-black-100",

  h2:
    "font-headline text-[clamp(1.25rem,1.7vw,1.375rem)] font-normal leading-[1.25] tracking-[-0.5%] text-black-100",

  h3:
    "font-headline text-[15px] font-normal leading-[1.4] tracking-[-1%] text-black-100",

  text:
    "font-satoshi text-[15px] font-medium leading-[1.4] tracking-[-2%] text-black-60",

  caption:
    "font-headline text-[clamp(0.8125rem,1.3vw,0.875rem)] font-normal leading-[1.43] tracking-[-1%] text-black-40",

  small:
    "font-satoshi text-[clamp(0.8125rem,1.3vw,0.875rem)] font-medium leading-[1.4] tracking-[-1%] text-black-40",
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
