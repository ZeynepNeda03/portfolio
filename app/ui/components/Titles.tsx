import Typography from "@/app/ui/styles/Typography";

type TitleProps = {
    title?: string;
    subtitle?: string;
    text?: string;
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
            className={`flex flex-col gap-2 mb-6! ${alignment === "center" ? "items-center text-center" : "items-start"
                } ${className}`}
        >
            <Typography variant="h1">{title}</Typography>
        </div>
    );
}

// Section Title
export function SectionTitle({
    title,
    subtitle,
    alignment = "left",
    captionPosition = "top",
    className = "",
}: TitleProps & { captionPosition?: "top" | "bottom" }) {
    const isBottom = captionPosition === "bottom";
    const heading = <Typography variant="h2">{title}</Typography>;

    return (
        <div
            className={`flex flex-col gap-1 mb-3! ${
                alignment === "center" ? "items-center text-center" : "items-start"
            } ${className}`}
        >
            {isBottom && heading}
            <Typography variant={isBottom ? "h3" : "caption"}>{subtitle}</Typography>
            {!isBottom && heading}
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
            className={`flex flex-col mb-1! ${alignment === "center" ? "items-center text-center" : "items-start"
                } ${className}`}
        >
            <Typography variant="h3">{title}</Typography>
            <Typography variant="caption">{subtitle}</Typography>
        </div>
    );
}

export function SubText({
    title,
    text,
    className = "",
}: TitleProps) {
    return (
        <div
            className={`flex flex-col mb-2! gap-2 items-left text-left
                } ${className}`}
        >
            <Typography variant="h3">{title}</Typography>
            <Typography variant="text">{text}</Typography>
        </div>
    );
}

// Body Text
export function Text({
    text,
    alignment = "left",
    className = "",
}: TitleProps) {
    return (
        <div
            className={`flex flex-col gap-1 mb-1! ${alignment === "center" ? "items-center text-center" : "items-start"
                } ${className}`}
        >
            <Typography variant="text">{text}</Typography>
        </div>
    );
}