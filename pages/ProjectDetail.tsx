import React, { useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { PROJECTS } from '../constants';
import { ProjectImage, ProjectNarrativeChapter } from '../types';
import { NavBar } from '../components/NavBar';
import { ImageLightbox } from '../components/ImageLightbox';
import { LoadingImage } from '../components/LoadingImage';
import { PortfolioDesignSummary, PortfolioEvidence, PortfolioProductGallery, type EvidenceRequest } from '../components/PortfolioEvidence';
import { getPortfolioProposal, type EvidenceGroup } from '../portfolioProposal';
import { getCaseStory, getReviewProject } from '../portfolioStory';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, Presentation, UsersRound, PenLine, Code2, ChartNoAxesCombined, ShieldCheck, Check } from 'lucide-react';
import nowAppResearchPdf from '../assets/docs/nowapp-research.pdf';

// Shared card shell, matches home page section cards
const CARD = 'section-card rounded-3xl border border-zinc-800 bg-zinc-900 overflow-hidden';

const ResponsibilityIcon: React.FC<{ text: string }> = ({ text }) => {
  const iconClass = 'w-4 h-4 shrink-0';
  if (/research|interview|reviewed|mapped|audit/i.test(text)) return <Search className={iconClass} aria-hidden="true" />;
  if (/align|partner|collaborat/i.test(text)) return <UsersRound className={iconClass} aria-hidden="true" />;
  if (/accessib|quality|guardrail/i.test(text)) return <ShieldCheck className={iconClass} aria-hidden="true" />;
  if (/design|iterat|prototype/i.test(text)) return <PenLine className={iconClass} aria-hidden="true" />;
  if (/build|built|code|frontend|backend|implement/i.test(text)) return <Code2 className={iconClass} aria-hidden="true" />;
  if (/test|measur|monitor|evaluat/i.test(text)) return <ChartNoAxesCombined className={iconClass} aria-hidden="true" />;
  return <Check className={iconClass} aria-hidden="true" />;
};

const ProjectGalleryRail: React.FC<{
  images: ProjectImage[];
  onOpen: (index: number) => void;
  label: string;
  showCaptions?: boolean;
}> = ({ images, onOpen, label, showCaptions }) => (
  <section className="project-gallery" aria-label={label}>
    <div className="project-gallery__rail no-scrollbar" data-lenis-prevent>
      {images.map((image, index) => (
        <button
          key={`${label}-${image.src}`}
          type="button"
          onClick={() => onOpen(index)}
          className="project-gallery__item"
          aria-label={`Enlarge image ${index + 1} of ${images.length}: ${image.alt}`}
        >
          <LoadingImage
            {...image.responsive}
            src={image.src}
            alt={image.alt}
            sizes="(max-width: 699px) 328px, 50vw"
            wrapperClassName="project-gallery__image-wrap"
            className="project-gallery__image"
            loading={index === 0 ? 'eager' : 'lazy'}
            fetchPriority={index === 0 ? 'high' : 'auto'}
          />
          {showCaptions && <span className="feature-tour__caption">{image.caption ?? image.alt}</span>}
        </button>
      ))}
    </div>
  </section>
);

// ─── Collapsible act card ─────────────────────────────────────────────────────
const ActCard: React.FC<{
  chapter: ProjectNarrativeChapter;
  index: number;
  defaultOpen?: boolean;
}> = ({ chapter, index, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const hasMore = chapter.paragraphs.length > 1 || (chapter.highlights?.length ?? 0) > 0;
  const contentId = `act-content-${index}`;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 overflow-hidden">
      {/* Always-visible header: label + title + first paragraph */}
      <div className="px-5 pt-5 pb-4">
        <p className="project-accent-label text-[10px] tracking-[0.02em] mb-1.5">
          {chapter.label}
        </p>
        <h3 className="text-base font-semibold text-zinc-100 leading-snug">
          {chapter.title}
        </h3>
        <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
          {chapter.paragraphs[0]}
        </p>
      </div>

      {hasMore ? (
        <>
          {/* Expandable body */}
          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                id={contentId}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 space-y-4">
                  {chapter.paragraphs.slice(1).map((para) => (
                    <p key={para} className="text-sm text-zinc-300 leading-relaxed">
                      {para}
                    </p>
                  ))}
                  {chapter.highlights && chapter.highlights.length > 0 ? (
                    <div className="flex flex-col gap-2 pt-1">
                      {chapter.highlights.map((item) => (
                        <div
                          key={item}
                          className="flex gap-3 items-start rounded-xl border border-zinc-800 bg-zinc-950/40 px-4 py-3"
                        >
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-zinc-600 shrink-0" />
                          <p className="text-sm text-zinc-400 leading-relaxed">{item}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Toggle footer */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls={contentId}
            className="w-full px-5 py-3.5 border-t border-zinc-800 flex items-center justify-between gap-3 text-left hover:bg-zinc-800/20 transition-colors"
          >
            <span className="text-[10px] text-zinc-600 tracking-[0.02em]">
              {isOpen ? 'Collapse' : 'See details'}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-zinc-600 shrink-0 transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </>
      ) : (
        <div className="h-2" />
      )}
    </div>
  );
};

// ─── Fallback chapters for projects without custom narrative ──────────────────
const buildFallbackChapters = (project: (typeof PROJECTS)[number]): ProjectNarrativeChapter[] => {
  const focusHighlights = [
    ...project.narrative.challenge.painPoints,
    ...project.narrative.challenge.constraints,
  ];
  return [
    {
      label: 'Act 01',
      title: 'Context and product tension',
      paragraphs: [
        project.narrative.introduction.summary,
        project.narrative.challenge.summary,
      ],
      highlights: focusHighlights.slice(0, 5),
    },
    {
      label: 'Act 02',
      title: 'What discovery made clear',
      paragraphs: [
        'Discovery reframed the scope around concrete user behavior, operational limits, and the decisions users needed to make with confidence.',
      ],
      highlights: project.narrative.challenge.insights,
    },
    {
      label: 'Act 03',
      title: 'How the solution was shaped',
      paragraphs: [
        'The solution focused on reducing friction, introducing guidance at the right moments, and aligning design decisions with measurable product outcomes.',
      ],
      highlights: project.narrative.approach,
    },
    {
      label: 'Act 04',
      title: 'Impact and follow-through',
      paragraphs: [
        'The documented delivery and outcomes are listed below.',
      ],
      highlights: project.narrative.outcome,
    },
  ];
};

const InterviewDepth: React.FC<React.PropsWithChildren<{ enabled: boolean }>> = ({ enabled, children }) => enabled ? (
  <details className="case-scan__depth section-card project-detail-card">
    <summary><span><strong>Full case narrative</strong><small>Responsibilities, research, process and results</small></span><ChevronDown size={18} aria-hidden="true" /></summary>
    <div className="case-scan__depth-content">{children}</div>
  </details>
) : <>{children}</>;

// ─── Page ─────────────────────────────────────────────────────────────────────
export const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const baseProject = PROJECTS.find((p) => p.id === id);
  const project = baseProject && getReviewProject(baseProject);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [evidenceRequest, setEvidenceRequest] = useState<EvidenceRequest | null>(null);
  const [activeEvidence, setActiveEvidence] = useState<EvidenceGroup['id']>('product');

  if (id === '8020-buybox') return <Navigate to="/project/8020-property-list" replace />;

  if (!project) {
    return <Navigate to="/" replace />;
  }

  const isFeatureTour = project.id === 'wenvue' || project.id === 'ask';
  const isCaseStudy = project.category === 'Freelance';
  const categoryLabel = isCaseStudy ? 'UX/UI case study' : project.category;
  const showNowAppResearch = project.id === 'freelance-1';
  const chapters = project.narrative.chapters ?? buildFallbackChapters(project);
  const snapshot = project.caseStudySnapshot;
  const proposal = getPortfolioProposal(project.id);
  const story = getCaseStory(project.id);
  const galleryImages = proposal ? proposal.groups.flatMap(group => group.cards.flatMap(card => card.images)) : project.images;
  const displayTools = project.tools;

  const sectionMotion = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-80px' },
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
  };

  return (
    <div data-feature-tour={isFeatureTour || undefined} data-portfolio-proposal={proposal ? 'true' : undefined} data-case-scan={story ? 'true' : undefined} className="project-detail-page min-h-screen text-zinc-100 selection:bg-zinc-700 selection:text-white">
      <NavBar />

      <main className="project-detail-main">
        <div className="project-detail-grid">

          {/* ── LEFT COLUMN ─────────────────────────────────────────────── */}
          <div className="project-detail-content space-y-3 md:space-y-4">

            {/* Card 1: Header, tag, title, subtitle, meta, summary */}
            <motion.div
              initial={story ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className={`${CARD} project-detail-card`}
            >
              <div className={`px-6 md:px-10 py-10 space-y-5${story ? ' case-scan__hero' : ''}`}>
                {/* Company tag */}
                <div className="flex items-center gap-3 flex-wrap">
                  <span
                    className={story ? "case-scan__category" : "px-3 py-1 bg-zinc-800 border border-zinc-700 rounded-full text-[10px] text-zinc-300"}
                  >
                    {story?.category ?? categoryLabel}
                  </span>
                </div>

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white leading-[1.1]">
                    {story?.title ?? project.title}
                  </h1>
                  <Link
                    to={`/project/${project.id}/presentation`}
                    className="glow-reactive glow-button btn-outline project-presentation-link inline-flex h-11 w-11 items-center justify-center rounded-full border shrink-0"
                    aria-label={`Open ${project.title} in presentation mode`}
                    title="Presentation mode"
                  >
                    <Presentation className="w-[18px] h-[18px]" aria-hidden="true" />
                  </Link>
                </div>

                {!story && <p className="text-xl text-zinc-400 leading-relaxed">{project.subtitle}</p>}

                {!story && <p className="text-[10px] text-zinc-500 tracking-[0.03em]">
                  {project.narrative.introduction.company}
                  {' · '}
                  {project.narrative.introduction.industry}
                  {' · '}
                  {project.narrative.introduction.year}
                </p>}

                <p className="text-lg text-zinc-200 leading-relaxed font-light">
                  {story?.preview ?? proposal?.heroSummary ?? project.narrative.introduction.summary}
                </p>

                {showNowAppResearch && (
                  <a
                    href={nowAppResearchPdf}
                    target="_blank"
                    rel="noreferrer"
                    className="glow-reactive glow-button btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold transition-colors"
                  >
                    Review research document
                    <Search className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}

              </div>
            </motion.div>

            {story && <PortfolioDesignSummary project={project} story={story} proposal={proposal} onShow={cardId => setEvidenceRequest({ cardId, nonce: Date.now() })} />}
            {proposal ? (
              <>
                <div className="proposal-mobile-gallery">
                  <PortfolioEvidence key={project.id + '-mobile'} proposal={proposal} onOpen={setLightboxIndex} request={evidenceRequest} variant="mobile" active={activeEvidence} onActive={setActiveEvidence} />
                </div>
              </>
            ) : story ? <div className="proposal-mobile-gallery"><PortfolioProductGallery images={project.images} onOpen={setLightboxIndex} /></div> : <ProjectGalleryRail showCaptions={isFeatureTour} images={project.images} onOpen={setLightboxIndex} label="Project images" />}

            {/* Long-form material remains available without crowding the overview. */}
            <InterviewDepth enabled={Boolean(story)}>
            {story && (
              <section className={`${CARD} project-detail-card`}>
                <div className="px-6 md:px-10 py-8 space-y-3">
                  <h2 className="project-accent-label text-xs font-bold">Background</h2>
                  <p className="text-sm text-zinc-300 leading-relaxed">{project.narrative.introduction.summary}</p>
                  <h3 className="project-accent-label text-xs font-bold">Outcome & scope</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">{story.delivered}</p>
                </div>
              </section>
            )}
            {/* Card 2: Role, title, responsibility cards, duration, tools */}
            <motion.div {...sectionMotion} className={`${CARD} project-detail-card`}>
              <div className="px-6 md:px-10 py-10 space-y-6">
                <h2 className="project-accent-label text-xs font-bold tracking-[0.03em]">Role</h2>

                <p className="text-lg text-zinc-200">{project.narrative.role.title}</p>

                <p className="text-[10px] text-zinc-600 tracking-[0.02em]">What I did</p>
                <div className="flex flex-col gap-2">
                  {project.narrative.role.responsibilities.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-3.5"
                    >
                      <span className="project-accent-label mt-0.5"><ResponsibilityIcon text={item} /></span>
                      <p className="text-sm text-zinc-400 leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>

                {project.narrative.role.collaborators?.length ? (
                  <div className="pt-2 space-y-3">
                    <p className="text-[10px] text-zinc-600 tracking-[0.02em]">
                      Worked with
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {project.narrative.role.collaborators.map((collaborator) => (
                        <span key={collaborator} className="rounded-full border border-zinc-800 bg-zinc-900/40 px-3.5 py-1.5 text-[11px] text-zinc-400">
                          {collaborator}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Duration + Tools stacked below */}
                <div className="space-y-6 pt-2">
                  <div>
                    <p className="text-[10px] text-zinc-600 tracking-[0.02em] mb-2">
                      Duration
                    </p>
                    <p className="text-sm text-zinc-300">{project.duration}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-600 tracking-[0.02em] mb-3">
                      Tools and tech
                    </p>
                    <div className="flex flex-wrap gap-2">
                    {displayTools.map((tool) => (
                        <span
                          key={tool}
                          className="px-3.5 py-1.5 rounded-full bg-zinc-900/40 border border-zinc-800 text-[11px] text-zinc-400"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {snapshot && (
              <motion.section {...sectionMotion} className={`${CARD} project-detail-card`} aria-labelledby="case-snapshot-heading">
                <div className="px-6 md:px-10 py-10">
                  <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6">
                    <h2
                      id="case-snapshot-heading"
                      className="project-accent-label text-xs font-bold tracking-[0.03em]"
                    >
                      Case study at a glance
                    </h2>
                    <p className="text-[10px] text-zinc-600 tracking-[0.02em]">
                      Evidence before output
                    </p>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      ['Business problem', snapshot.businessProblem],
                      ['Discovery and constraints', snapshot.discoveryAndConstraints],
                      ['Key design decision', snapshot.keyDesignDecision],
                      ['Observed impact', snapshot.observedImpact],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-4"
                      >
                        <dt className="text-[10px] text-zinc-600 tracking-[0.02em]">
                          {label}
                        </dt>
                        <dd className="mt-2 text-sm text-zinc-300 leading-relaxed">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </motion.section>
            )}

            {/* Card 3: Case narrative, collapsible act cards */}
            <motion.div {...sectionMotion} className={`${CARD} project-detail-card`}>
              <div className="px-6 md:px-10 pt-10 pb-4">
                <h2 className="project-accent-label text-xs font-bold tracking-[0.03em]">
                  Case narrative
                </h2>
              </div>
              <div className="px-6 md:px-10 pb-10 space-y-3">
                {chapters.map((chapter, i) => (
                  <ActCard
                    key={`${chapter.label}-${chapter.title}`}
                    chapter={chapter}
                    index={i}
                    defaultOpen={!story && i === 0}
                  />
                ))}
              </div>
            </motion.div>

            </InterviewDepth>
            {!story && !proposal && <ProjectGalleryRail showCaptions={isFeatureTour} images={project.images} onOpen={setLightboxIndex} label="Project images after the case narrative" />}
          </div>

          {/* RIGHT COLUMN, sticky image panel */}
          <aside className="project-detail-aside hidden lg:block">
            {/* data-lenis-prevent: opt this container out of global Lenis
                smooth-scroll so its internal overflow-y-auto can receive
                wheel events directly (Lenis steals them otherwise). */}
            <div
              data-lenis-prevent
              className="project-detail-aside__rail no-scrollbar"
            >
              {proposal ? <PortfolioEvidence key={project.id + '-desktop'} proposal={proposal} onOpen={setLightboxIndex} request={evidenceRequest} variant="desktop" active={activeEvidence} onActive={setActiveEvidence} /> : story ? <PortfolioProductGallery images={project.images} onOpen={setLightboxIndex} /> : project.images.map((image, i) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  className="project-detail-aside__image"
                  aria-label={`Open image ${i + 1} of ${project.images.length}`}
                >
                  <LoadingImage
                    {...image.responsive}
                    src={image.src}
                    alt={image.alt}
                    sizes="(min-width: 1440px) 42vw, 45vw"
                    wrapperClassName="project-detail-aside__image-wrap"
                    className="project-detail-aside__preview"
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 ? 'high' : 'auto'}
                  />
                  {(isFeatureTour || story) && <span className="feature-tour__caption">{image.caption ?? image.alt}</span>}
                </button>
              ))}
            </div>
          </aside>
        </div>

        <footer className="mt-16 pt-8 border-t border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6 text-zinc-600 text-[10px] tracking-[0.02em]">
          <span>
            {story?.title ?? project.title}{!story && `, ${project.category}`}
          </span>
          <span>© 2026 Germán David Alvarez</span>
        </footer>
      </main>

      <ImageLightbox
        images={galleryImages}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(i) => setLightboxIndex(i)}
      />
    </div>
  );
};
