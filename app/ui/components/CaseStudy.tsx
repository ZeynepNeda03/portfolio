import type { MouseEvent, ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import Typography from "@/app/ui/styles/Typography";

type CaseStudyCardProps = {
  title: string;
  caption: string;
  status: string | number;
  href?: string;
  image?: StaticImageData;
  children?: ReactNode; // custom content instead of an image
  className?: string;
  id?: string;
  onClick?: (e: MouseEvent) => void;
};

export default function CaseStudyCard({
  title,
  caption,
  status,
  href,
  image,
  children,
  className = "",
  id,
  onClick,
}: CaseStudyCardProps) {
  const card = (
    <article className={`w-full ${className}`}>
      {image ? (
        <Image
          src={image}
          alt={title}
          sizes="(max-width: 600px) 100vw, 400px"
          className="block"
          style={{ width: "100%", height: "auto" }}
        />
      ) : (
        <div className="flex aspect-4/3 w-full items-center justify-center bg-[#f0f4f9]">
          {children}
        </div>
      )}

      <div className="mt-2 flex items-baseline justify-between gap-4">
        <div className="flex min-w-0 flex-wrap gap-1">
          <Typography variant="h3">{title}</Typography>
          <Typography variant="caption">{caption}</Typography>
        </div>
        <Typography variant="caption">{status}</Typography>
      </div>
    </article>
  );

  return href ? (
    <Link id={id} href={href} onClick={onClick} className="block w-full min-w-0">
      {card}
    </Link>
  ) : (
    card
  );
}