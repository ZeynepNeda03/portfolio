import Typography from "@/app/components/styles/Typography";

type TitleProps = {
    title: string;
    subtitle?: string;
    alignment?: "left" | "center";
    className?: string;
};

// Page Title
export function PageTitle({
    title,
    alignment = "left",
    className = "",
}: TitleProps) {
    return (
        <div
            className={`flex flex-col gap-2 ${alignment === "center" ? "items-center text-center" : "items-start"
                } ${className}`}
        >
            <Typography variant="display">{title}</Typography>
        </div>
    );
}

// Section Title
export function SectionTitle({
    title,
    subtitle,
    alignment = "left",
    className = "",
}: TitleProps) {
    return (
        <div
            className={`flex flex-col gap-1 ${alignment === "center" ? "items-center text-center" : "items-start"
                } ${className}`}
        >
            <Typography variant="caption">{subtitle}</Typography>
            <Typography variant="h2">{title}</Typography>
        </div>
    );
}

// Project Title
export function SubTitle({
    title,
    subtitle,
    alignment = "left",
    className = "",
}: TitleProps) {
    return (
        <div
            className={`flex flex-col gap-1 ${alignment === "center" ? "items-center text-center" : "items-start"
                } ${className}`}
        >
            <Typography variant="h3">{title}</Typography>
            <Typography variant="text">{subtitle}</Typography>
        </div>
    );
}