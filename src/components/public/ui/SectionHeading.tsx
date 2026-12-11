type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
};

export function SectionHeading({ eyebrow, title, description, align = "center" }: Props) {
  const alignment = align === "center" ? "mx-auto text-center" : "text-left";
  return (
    <div className={`max-w-2xl ${alignment}`}>
      {eyebrow && <p className="text-sm font-semibold uppercase tracking-widest text-teal-600">{eyebrow}</p>}
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-base text-slate-600 sm:text-lg">{description}</p>}
    </div>
  );
}
