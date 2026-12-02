export function AuthHeading({ eyebrow, title, accent, description }: { eyebrow: string; title: string; accent: string; description: string }) {
  return (
    <div>
      <p className="dd-accent text-[10px] font-semibold tracking-[0.22em] uppercase">{eyebrow}</p>
      <h1 className="dd-text mt-4 text-4xl leading-none font-black tracking-[-0.05em] sm:text-5xl">
        {title}
        <span className="dd-accent block">{accent}</span>
      </h1>
      <p className="dd-muted mt-5 max-w-md text-sm leading-7">{description}</p>
    </div>
  );
}
