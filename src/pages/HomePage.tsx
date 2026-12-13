import { lazy, Suspense } from "react";
import { DeferredMount } from "@/components/DeferredMount";
import { Hero } from "@/components/Hero";

const loadExperience = () => import("@/components/ExperienceSection");
const loadAchievements = () => import("@/components/AchievementsSection");
const loadProjects = () => import("@/components/ProjectsSection");
const loadEducation = () => import("@/components/EducationSection");
const loadContact = () => import("@/components/ContactFooter");

const ExperienceSection = lazy(() =>
  loadExperience().then((m) => ({ default: m.ExperienceSection })),
);
const AchievementsSection = lazy(() =>
  loadAchievements().then((m) => ({ default: m.AchievementsSection })),
);
const ProjectsSection = lazy(() =>
  loadProjects().then((m) => ({ default: m.ProjectsSection })),
);
const EducationSection = lazy(() =>
  loadEducation().then((m) => ({ default: m.EducationSection })),
);
const ContactFooter = lazy(() =>
  loadContact().then((m) => ({ default: m.ContactFooter })),
);

function Slice({ height }: { height: number }) {
  return <div className="page-skeleton" style={{ minHeight: height }} aria-hidden />;
}

export function HomePage() {
  return (
    <>
      <Hero />
      <DeferredMount id="experience" minHeight={560} prefetch={loadExperience}>
        <Suspense fallback={<Slice height={560} />}>
          <ExperienceSection />
        </Suspense>
      </DeferredMount>
      <DeferredMount id="achievements" minHeight={720} prefetch={loadAchievements}>
        <Suspense fallback={<Slice height={720} />}>
          <AchievementsSection />
        </Suspense>
      </DeferredMount>
      <DeferredMount id="projects" minHeight={780} prefetch={loadProjects}>
        <Suspense fallback={<Slice height={780} />}>
          <ProjectsSection />
        </Suspense>
      </DeferredMount>
      <DeferredMount id="education" minHeight={380} prefetch={loadEducation}>
        <Suspense fallback={<Slice height={380} />}>
          <EducationSection />
        </Suspense>
      </DeferredMount>
      <DeferredMount id="contact" minHeight={480} prefetch={loadContact}>
        <Suspense fallback={<Slice height={480} />}>
          <ContactFooter />
        </Suspense>
      </DeferredMount>
    </>
  );
}
