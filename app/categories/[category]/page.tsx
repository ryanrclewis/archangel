import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BreadcrumbNavigation } from "@/app/components/BreadcrumbNavigation";
import { CategoryHorizontalList } from "@/app/components/CategoryHorizontalList";
import { CurriculumVitaeSection } from "@/app/components/CurriculumVitaeSection";
import { CategorySchematicIcon } from "@/app/components/InterfaceIcons";
import { PageLayout } from "@/app/components/PageLayout";
import {
  customSystemRecords,
  educationRecords,
  governmentRecords,
  industryRecords,
} from "@/app/data/curriculum_vitae";
import {
  CATEGORY_SEQUENCE_CODES,
  projects,
  type ProjectCategory,
} from "@/app/data/project_catalog";
import siteConfiguration from "@/app/data/site_configuration.json";

const CATEGORY_SPECIFICATIONS: Record<
  ProjectCategory,
  { label: string; description: string }
> = {
  custom: {
    label: "Custom",
    description:
      "Software systems developed for individual organizations, parishes, and households.",
  },
  government: {
    label: "Government",
    description:
      "Public-sector web portals, regulatory registries, and statewide design standards developed for government agencies.",
  },
  industry: {
    label: "Industry",
    description:
      "Human-machine interfaces, enterprise applications, and product design specifications developed with commercial engineering teams.",
  },
  research: {
    label: "Research",
    description:
      "Empirical user studies, accessibility evaluations, and interface prototypes conducted in university research programs.",
  },
};

export function generateStaticParams() {
  return Object.keys(CATEGORY_SPECIFICATIONS).map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: categoryIdentifier } = await params;
  const specification = CATEGORY_SPECIFICATIONS[categoryIdentifier as ProjectCategory];
  if (!specification) {
    return { title: "Category Not Found | Archangel Laboratories" };
  }
  return {
    title: `${specification.label} | Archangel Laboratories`,
    description: specification.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categoryIdentifier } = await params;
  const typedCategory = categoryIdentifier as ProjectCategory;
  const specification = CATEGORY_SPECIFICATIONS[typedCategory];

  if (!specification) notFound();

  const categoryProjects = projects.filter(
    (project) => project.category === typedCategory && !project.archived,
  );
  const sequenceCode = CATEGORY_SEQUENCE_CODES[typedCategory];

  return (
    <PageLayout>
      <div className="category-page">
        <section className="category-header" aria-labelledby="category-heading">
          <BreadcrumbNavigation
            entries={[
              { label: "Index", url: "/" },
              { label: specification.label },
            ]}
          />
          <div className="category-header-code">
            <CategorySchematicIcon category={typedCategory} size="0.95rem" />
            <span>
              CAT. {sequenceCode} {"//"} {String(categoryProjects.length).padStart(2, "0")}{" "}
              ACTIVE RECORDS
            </span>
          </div>
          <h1 id="category-heading">{specification.label}</h1>
          <p>
            {specification.description}
            {typedCategory === "custom" && (
              <>
                {" "}
                Inquiries regarding custom software development are received at{" "}
                <a
                  className="category-header-link"
                  href={`mailto:${siteConfiguration.contactEmailAddress}`}
                >
                  {siteConfiguration.contactEmailAddress}
                </a>
                .
              </>
            )}
          </p>
        </section>

        <CategoryHorizontalList projects={categoryProjects} />

        {typedCategory === "custom" && (
          <CurriculumVitaeSection
            identifier="chronology"
            title="Chronology"
            records={customSystemRecords}
          />
        )}
        {typedCategory === "government" && (
          <CurriculumVitaeSection
            identifier="public-service"
            title="Public Service"
            records={governmentRecords}
          />
        )}
        {typedCategory === "industry" && (
          <CurriculumVitaeSection
            identifier="industrial-employment"
            title="Industrial Employment"
            records={industryRecords}
          />
        )}
        {typedCategory === "research" && (
          <CurriculumVitaeSection
            identifier="academic-degrees"
            title="Academic Degrees"
            subtitle="Graduate and undergraduate degree programs completed or in progress at Michigan State University."
            records={educationRecords}
          />
        )}
      </div>
    </PageLayout>
  );
}
