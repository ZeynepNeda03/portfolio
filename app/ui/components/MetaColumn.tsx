import { SubTitle, Text } from "@/app/ui/components/Titles";

type MetaColumnProps = {
  title: string;
  items: [string, ...string[]]; // one or more
  direction?: "column" | "row";
  className?: string;
};

export default function MetaColumn({
  title,
  items,
  direction = "column",
  className = "",
}: MetaColumnProps) {
  const isRow = direction === "row";

  return (
    <div
      className={`flex ${
        isRow ? "flex-row flex-wrap items-baseline gap-x-4" : "flex-col"
      } ${className}`}
    >
      <SubTitle subtitle={title} className={isRow ? "mb-2!" : ""} />
      {items.map((item) => (
        <Text key={item} text={item} />
      ))}
    </div>
  );
}