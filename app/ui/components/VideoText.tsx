import { SubText } from "@/app/ui/components/Titles";

interface VideoTextSectionProps {
  video: string;
  title: string;
  text: string;
  className?: string;
}

export default function VideoTextSection({
  video,
  title,
  text,
  className = "",
}: VideoTextSectionProps) {
  return (
    <section
      className={`grid grid-cols-1 md:grid-cols-5 w-full items-stretch gap-4 md:gap-0 mt-4.5 ${className}`}
    >
      {/* Video */}
      <div className="md:col-span-3 aspect-square w-full bg-[#E8E8E8] p-6 md:p-9 overflow-hidden">
        <video
          src={video}
          autoPlay
          muted
          loop
          playsInline
          className="block w-full h-full object-contain"
        />
      </div>

      {/* Text */}
      <div className="md:col-span-2 flex items-start md:items-end justify-start md:pl-9">
        <SubText title={title} text={text} />
      </div>
    </section>
  );
}