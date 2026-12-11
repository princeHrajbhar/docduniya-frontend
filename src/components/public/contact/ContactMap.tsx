import { siteConfig } from "../data/site";
import { buttonClass } from "../ui/button";
import { Container } from "../ui/Container";

/** 5. Map placeholder for the head office. Swap for a real map embed later. */
export function ContactMap() {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.address)}`;
  return (
    <section aria-label="Head office location" className="py-16 sm:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-teal-50 ring-1 ring-teal-100">
          <div
            aria-hidden="true"
            className="h-72 bg-[linear-gradient(to_right,rgb(13_148_136/0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgb(13_148_136/0.08)_1px,transparent_1px)] bg-[size:32px_32px] sm:h-96"
          >
            <div className="absolute left-[10%] top-1/3 h-3 w-2/3 -rotate-6 rounded-full bg-white" />
            <div className="absolute left-1/2 top-0 h-full w-3 rotate-12 rounded-full bg-white" />
            <span className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-full text-5xl sm:top-1/2 drop-shadow">📍</span>
          </div>
          <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white p-5 shadow-xl sm:inset-x-auto sm:left-6 sm:max-w-sm">
            <p className="font-semibold text-slate-900">DocDuniya Head Office</p>
            <p className="mt-1 text-sm text-slate-600">{siteConfig.address}</p>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "mt-4 px-4 py-2 text-sm sm:text-sm")}>
              Get directions
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
