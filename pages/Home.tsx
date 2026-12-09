import { APPROVED_PORTFOLIO } from '../portfolioRelease';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { NavBar } from '../components/NavBar';
import { LoadingImage } from '../components/LoadingImage';
import { HeroPhysics } from '../components/HeroPhysics';
import { resolvedLogos } from '../components/ToolsCarousel';
import { DraggableTicker as Ticker } from '../components/DraggableTicker';
import { ResponsivePills } from '../components/ResponsivePills';
import { EXPERIENCE, PROJECTS, SKILLS } from '../constants';
import { getPortfolioProposal } from '../portfolioProposal';
import { getCaseStory } from '../portfolioStory';
import '../components/home-review-v4.css';
import '../components/home-opening-preview.css';
import { playDashboardOpening } from '../components/dashboardOpening';

// The approved entrance and mobile gravity experience runs in both development and production.
const OPENING_ENABLED = APPROVED_PORTFOLIO;
let dashboardOpeningPlayed = false;

// Review-only copy, distilled from the documented case outcomes.
const reviewExperience: Record<string, string[]> = {
  '8020REI': [
    'Lead discovery, research, design, implementation and measurement with clients and cross-functional teams.',
    'Built Metrics Hub with 140+ widget types and 9 documented source integrations; uncovered a mail-delivery blocker.',
    'Helped launch 8020ROOF in six weeks; co-built Phoenix across four brands.',
    'Property experience: +50% daily active users, 70%+ positive CSAT and ~80% fewer reported issues.',
    'Led Clients reporting improvements: aligned ROI and funnel rules, exposed metric sources and shipped self-serve reports and exports.',
    'Directed adoption tracking across six internal apps and 40 features, shipping usage dashboards and reusable design-system components.',
  ],
  'Metro de Bogotá': [
    'Designed the corporate website and intranet with the Technology team, including news publishing automation.',
    'Designed public milestone communications, newspaper and TV campaigns, and materials for events attended by the mayor and president.',
    'Worked with public response teams to align communications for residents and stakeholders.',
  ],
  'Rd Studio': [
    '3D-modeled furniture and built wood prototypes for restaurants and interior spaces.',
    'Researched client needs and measured sites; coordinated quotations, production and delivery with manufacturers and distributors.',
    'Photographed prototypes and finished designs.',
  ],
};

const projectOrder = [
  'wenvue',
  '8020-roof',
  'phoenix',
  'ask',
  'habi-funnels',
  '8020-metrics-hub',
  '8020-property-list',
];

// Put design, collaboration and implementation tools first. Every tool remains
// available through the responsive overflow action, without repeating rows.
const toolPriority = ['wenvue', 'Figma', 'Claude Code', 'Codex', 'Photoshop', 'ChatGPT', 'Asana', 'GitHub', 'React', 'Next.js', 'BigQuery', 'Illustrator', 'Jira'];
const reviewTools = [...resolvedLogos].sort((a,b)=>{
  const rank=(label:string)=>{const n=toolPriority.indexOf(label);return n<0?toolPriority.length:n;};
  return rank(a.label)-rank(b.label);
});
const reviewSkillGroups=SKILLS.map(group=>({...group,pills:group.items.map(label=>({label}))}));

const orderedProjects = PROJECTS
  .filter((project) => projectOrder.includes(project.id))
  .sort((a, b) => projectOrder.indexOf(a.id) - projectOrder.indexOf(b.id))
  .map(project => {
    const proposal = getPortfolioProposal(project.id);
    const story = getCaseStory(project.id);
    return {
      ...project,
      coverImage: proposal?.cover ?? project.coverImage,
      showcaseTitle: story?.title ?? project.showcaseTitle,
      showcasePreview: story?.homeHighlight?.context ?? story?.preview ?? proposal?.showcasePreview ?? project.showcasePreview,
      showcaseMetric: story?.homeHighlight,
    };
  });

function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton" aria-hidden="true">
      <div className="dashboard-skeleton__left">
        <div className="dashboard-skeleton__hero dashboard-skeleton__block">
          <i /><i /><i />
        </div>
        <div className="dashboard-skeleton__lower">
          <div className="dashboard-skeleton__experience">
            {EXPERIENCE.map((item) => <div className="dashboard-skeleton__block" key={item.company}><i /><i /></div>)}
          </div>
          <div className="dashboard-skeleton__skills dashboard-skeleton__block">
            <i /><i /><i /><i />
          </div>
        </div>
      </div>
      <div className="dashboard-skeleton__projects">
        {Array.from({ length: 4 }, (_, index) => <div className="dashboard-skeleton__block" key={index}><b /><i /><i /></div>)}
      </div>
    </div>
  );
}

export const Home: React.FC = () => {
  const [activeExperience, setActiveExperience] = useState<number | null>(null);
  const toggleExperience = (index:number) => setActiveExperience(current => current === index ? null : index);
  const [hoveredProject, setHoveredProject] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const projectsRef = useRef<HTMLDivElement>(null);
  const dashboardRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [openingPending, setOpeningPending] = useState(() => OPENING_ENABLED && !dashboardOpeningPlayed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useLayoutEffect(() => {
    if (!OPENING_ENABLED) return;
    const finish = () => { dashboardOpeningPlayed = true; setOpeningPending(false); setReady(true); };
    if (!openingPending || reduceMotion || !dashboardRef.current) { finish(); return; }
    return playDashboardOpening(dashboardRef.current, finish);
  }, [openingPending, reduceMotion]);

  useEffect(() => {
    if (OPENING_ENABLED) return;
    const timer = window.setTimeout(() => setReady(true), reduceMotion ? 0 : 250);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  // A small, slow peek makes the mobile project rail discoverable without
  // taking control away from a person who has started swiping it.
  useEffect(() => {
    const rail = projectsRef.current;
    // In the calmer review, the rail's peek is user-driven. The next card is
    // visible at the edge on mobile without an automatic scroll animation.
    if (APPROVED_PORTFOLIO) return;
    if (!ready || !rail || reduceMotion || !window.matchMedia('(max-width: 699px)').matches) return;
    let stopped = false;
    let frame = 0;
    const stop = () => { stopped = true; cancelAnimationFrame(frame); };
    const startTimer = window.setTimeout(() => {
      const started = performance.now();
      const animate = (now: number) => {
        if (stopped) return;
        const progress = Math.min((now - started) / 4200, 1);
        rail.scrollLeft = 38 * Math.sin(Math.PI * progress);
        if (progress < 1) frame = requestAnimationFrame(animate);
      };
      frame = requestAnimationFrame(animate);
    }, 900);
    rail.addEventListener('pointerdown', stop, { once: true });
    rail.addEventListener('wheel', stop, { once: true });
    return () => {
      stop();
      window.clearTimeout(startTimer);
      rail.removeEventListener('pointerdown', stop);
      rail.removeEventListener('wheel', stop);
    };
  }, [ready, reduceMotion]);

  return (
    <div className="dashboard-page">
      <NavBar />
      <main ref={dashboardRef} data-opening-preview={OPENING_ENABLED || undefined} data-dashboard-opening={openingPending ? 'pending' : undefined} className={'dashboard' + (ready ? ' dashboard--ready' : '') + (activeExperience !== null ? ' dashboard--experience-open' : '') + (hoveredProject ? ' dashboard--project-hovered' : '')}>
        <div className="dashboard__left">
          <section className={'dashboard-hero' + (activeExperience !== null ? ' is-condensed' : '')} aria-label="Introduction">
            <HeroPhysics active={ready} interactive={APPROVED_PORTFOLIO} openingPreview={OPENING_ENABLED} />
            <h1><span className="dashboard-hero__typed dashboard-hero__typed--name">Germán Alvarez</span></h1>
            <p className="dashboard-hero__description" aria-hidden={activeExperience !== null}>
              I design and build data-heavy B2B SaaS and mobile-first products, from research and metrics to production code.
            </p>
            <p className="dashboard-hero__role"><span className="dashboard-hero__typed dashboard-hero__typed--role">Sr. product designer</span></p>
          </section>

          <div className="dashboard__lower">
            <section className="dashboard-experience" aria-label="Experience">
              {EXPERIENCE.map((experience, index) => {
                const expanded = activeExperience === index;
                const condensed = activeExperience !== null && !expanded;
                const detailsId = 'dashboard-experience-' + index;
                return (
                  <article
                    key={experience.company}
                    className={'dashboard-experience__card' + (expanded ? ' is-expanded' : '') + (condensed ? ' is-condensed' : '')}
                    onClick={() => toggleExperience(index)}
                  >
                    <button
                      type="button"
                      className="dashboard-experience__trigger"
                      aria-expanded={expanded}
                      aria-controls={detailsId}
                      onClick={(event) => { event.stopPropagation(); toggleExperience(index); }}
                    >
                      <span className="dashboard-experience__heading">
                        <strong>{APPROVED_PORTFOLIO && experience.company === 'Rd Studio' ? 'RD Studio' : experience.company}</strong>
                        <span>{experience.role}, {experience.period}</span>
                      </span>
                      <span className="dashboard-experience__subline" aria-hidden={condensed && !APPROVED_PORTFOLIO}>
                        <span>{experience.location || 'On-site · Bogotá'}</span>
                      </span>
                      <span className="dashboard-experience__toggle-hit" aria-hidden="true">
                        <ChevronDown size={16} className={'dashboard-experience__chevron' + (expanded ? ' is-expanded' : '')} />
                      </span>
                    </button>
                    <div id={detailsId} className="dashboard-experience__details" aria-hidden={!expanded} tabIndex={APPROVED_PORTFOLIO && expanded ? 0 : undefined}
                      data-lenis-prevent={APPROVED_PORTFOLIO ? true : undefined}
                      onClick={APPROVED_PORTFOLIO ? (event) => event.stopPropagation() : undefined}>
                      <ul>
                        {(APPROVED_PORTFOLIO ? reviewExperience[experience.company] ?? experience.description : experience.description).map((detail) => <li key={detail}>{detail}</li>)}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </section>

            <section className="dashboard-skills" aria-label="Skills and tools" data-lenis-prevent={APPROVED_PORTFOLIO ? true : undefined}>
              {APPROVED_PORTFOLIO ? <>
                <div className="dashboard-skills__group dashboard-skills__tools-quiet">
                  <h2>Tool stack</h2>
                  <ResponsivePills items={reviewTools} rows={2} title="Tools" tools />
                </div>
                {reviewSkillGroups.map(group=><div className="dashboard-skills__group" key={group.category}>
                  <h2>{group.category}</h2>
                  <ResponsivePills items={group.pills} rows={1} title={group.category}/>
                </div>)}
              </> : <>
              <div className="dashboard-skills__tools">
                <Ticker items={resolvedLogos.slice(0, 10)} duration={92} tools />
                <Ticker items={resolvedLogos.slice(10, 20)} duration={98} reverse tools />
                <Ticker items={resolvedLogos.slice(20)} duration={104} tools />
              </div>
              <div className="dashboard-skills__groups">
                {SKILLS.map((group, index) => {
                  const midpoint = Math.ceil(group.items.length / 2);
                  return (
                    <div className="dashboard-skills__group" key={group.category}>
                      <h2>{group.category}</h2>
                      <Ticker items={group.items.slice(0, midpoint).map((label) => ({ label }))} duration={80 + index * 6} reverse={index === 1} />
                      <Ticker items={group.items.slice(midpoint).map((label) => ({ label }))} duration={88 + index * 6} reverse={index !== 1} />
                    </div>
                  );
                })}
              </div>
              </>}
            </section>
          </div>
        </div>

        <section className="dashboard-projects" aria-label="Selected projects">
          <div className="dashboard-projects__rail no-scrollbar" ref={projectsRef} data-lenis-prevent>
            {orderedProjects.map((project, index) => (
              <Link
                to={'/project/' + project.id}
                key={project.id}
                className={'dashboard-project' + (hoveredProject === project.id ? ' is-hovered' : '')}
                onMouseEnter={() => { if (!APPROVED_PORTFOLIO) setHoveredProject(project.id); }}
                onMouseLeave={() => { if (!APPROVED_PORTFOLIO) setHoveredProject(null); }}
                onFocus={() => { if (!APPROVED_PORTFOLIO) setHoveredProject(project.id); }}
                onBlur={() => setHoveredProject(null)}
                aria-label={'View ' + project.title + ' project'}
              >
                <div className="dashboard-project__image">
                  <LoadingImage
                    {...(project.coverImage ?? project.images[0])?.responsive}
                    src={project.coverImage?.src || project.images[0]?.src}
                    compactSrc={project.coverImage?.compactSrc}
                    compactSrcSet={project.coverImage?.compactSrcSet}
                    alt={project.coverImage?.alt || project.title}
                    sizes="(max-width: 699px) 39vw, (max-width: 1023px) 194px, 15vw"
                    wrapperClassName="dashboard-project__image-wrap"
                    className="dashboard-project__img"
                    loading={index < 2 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                  />
                </div>
                <div className="dashboard-project__copy">
                  <h2>{project.showcaseTitle || project.title}</h2>
                  {project.showcaseMetric && <div className="dashboard-project__metric"><strong>{project.showcaseMetric.value}</strong><span>{project.showcaseMetric.label}</span></div>}
                  <p>{project.showcasePreview || project.subtitle}</p>
                </div>
                <span className="dashboard-project__arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
              </Link>
            ))}
          </div>
        </section>

        <AnimatePresence>
          {!ready && !OPENING_ENABLED && (
            <motion.div className="dashboard-loading" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.36, ease: [.25, .8, .25, 1] }}>
              <DashboardSkeleton />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};
