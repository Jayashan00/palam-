import { PageHeader } from './page-header';

export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: { h: string; p: string }[];
}) {
  return (
    <>
      <PageHeader title={title} sub={updated} />
      <article className="container-page max-w-3xl space-y-10 py-10 md:py-14">
        {sections.map((section, i) => (
          <section key={section.h}>
            <h2 className="text-2xl">
              <span className="tnum mr-3 text-brand">{i + 1}.</span>
              {section.h}
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-muted">{section.p}</p>
          </section>
        ))}
      </article>
    </>
  );
}
