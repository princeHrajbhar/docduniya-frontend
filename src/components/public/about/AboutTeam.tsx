import { team } from "../data/content";
import { Avatar } from "../ui/Avatar";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 7. Leadership team. */
export function AboutTeam() {
  return (
    <section id="team" className="scroll-mt-20 py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Our team"
          title="The people behind DocDuniya"
          description="A team of doctors, engineers and designers working to make healthcare easier for everyone."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <div key={member.name} className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <div className="flex justify-center">
                <Avatar name={member.name} size="lg" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{member.name}</h3>
              <p className="text-sm font-medium text-teal-700">{member.role}</p>
              <p className="mt-3 text-sm text-slate-600">{member.bio}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
