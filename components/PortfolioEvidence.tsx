import React, { useEffect, useMemo, useRef } from 'react';
import { ArrowDownRight, Blocks, CalendarDays, ChartNoAxesCombined, CircleHelp, Compass, Database, GitBranch, KeyRound, Layers3, ListChecks, Maximize2, Mountain, Target, UsersRound, Workflow } from 'lucide-react';
import type { EvidenceCard, EvidenceGroup, PortfolioProposal } from '../portfolioProposal';
import type { CaseStory } from '../portfolioStory';
import type { Project, ProjectImage } from '../types';
import './portfolio-story.css';
import { LoadingImage } from './LoadingImage';
import { ResponsivePills } from './ResponsivePills';

export type EvidenceRequest = { cardId: string; nonce: number };

function MetricIcon({ label }: { label: string }) {
  const Icon = /accounts/i.test(label) ? KeyRound
    : /agents|clients|users/i.test(label) ? UsersRound
    : /records|sources|integrations/i.test(label) ? Database
    : /weeks|delivery|production|prototype/i.test(label) ? CalendarDays
    : /brands|component|files|widget/i.test(label) ? Blocks
    : /conversion|activity|CSAT|issues/i.test(label) ? ChartNoAxesCombined
    : /screens|states/i.test(label) ? Layers3
    : /automation/i.test(label) ? Workflow : ListChecks;
  return <Icon size={15} aria-hidden="true" />;
}

export const PortfolioDesignSummary: React.FC<{
  project: Project;
  story: CaseStory;
  proposal?: PortfolioProposal;
  onShow: (cardId: string) => void;
}> = ({ project, story, proposal, onShow }) => {
  const stats = story.metrics ?? proposal?.stats;
  const toolLabels = proposal && !project.tools.includes('Figma') ? ['Figma · documentation',...project.tools] : project.tools;
  const tools = useMemo(()=>toolLabels.map(label=>({label})),[project.tools,proposal]);
  return (
    <section className="proposal-summary section-card project-detail-card" aria-label="Case overview">
      <div className="proposal-summary__main">
        {Boolean(stats?.length) && (
          <div className="case-scan__scope">
            <h2>{story.metrics ? story.metricLabel : 'Design scope'}</h2>
            <dl className="proposal-summary__metrics">
              {stats!.map(({ value, label }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd><MetricIcon label={label} />{value}</dd>
                </div>
              ))}
            </dl>
            {story.metricNote && <p className="case-scan__metric-note">{story.metricNote}</p>}
          </div>
        )}
        <dl className="case-scan__facts">
          <div><dt><CircleHelp size={18} aria-hidden="true" /><span>Problem</span></dt><dd>{story.problem}</dd></div>
          <div><dt><Target size={18} aria-hidden="true" /><span>My contribution</span></dt><dd>{story.contribution}</dd></div>
          <div><dt><Mountain size={18} aria-hidden="true" /><span>Challenge</span></dt><dd>{story.challenge}</dd></div>
          <div><dt><Compass size={18} aria-hidden="true" /><span>Method</span></dt><dd>{story.method}</dd></div>
          <div><dt><GitBranch size={18} aria-hidden="true" /><span>Key decision</span></dt><dd>{story.decision}</dd></div>
        </dl>
        <div className="case-scan__tools">
          <h3>Tools</h3>
          <ResponsivePills items={tools} rows={1} title="Project tools" />
        </div>
        {proposal && (
          <div className="proposal-summary__decisions">
            <h3>Explore the decisions</h3>
            {story.metrics && <p className="case-scan__design-scope">Design evidence · {proposal.stats.map(({ value, label }) => `${value} ${label.toLowerCase()}`).join(' · ')}</p>}
            {proposal.decisions.map(decision => (
              <button key={decision.cardId} type="button" className="case-scan__decision" onClick={() => onShow(decision.cardId)}>
                {decision.title}<ArrowDownRight size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

type IndexedCard = EvidenceCard & { imageStart: number };
type IndexedGroup = Omit<EvidenceGroup, 'cards'> & { cards: IndexedCard[] };

function indexGroups(groups: EvidenceGroup[]): IndexedGroup[] {
  let imageStart = 0;
  return groups.map(group => ({ ...group, cards: group.cards.map(card => {
    const item = { ...card, imageStart };
    imageStart += card.images.length;
    return item;
  }) }));
}

const GalleryImage: React.FC<{
  image: ProjectImage;
  onOpen: () => void;
  eager?: boolean;
  comparison?: boolean;
  label?: string;
}> = ({ image, onOpen, eager, comparison, label }) => (
  <figure className="proposal-evidence-figure">
    <button type="button" className="proposal-evidence-figure__image-button"
      onClick={onOpen} aria-label={`Inspect ${image.alt} at full resolution`}>
      <LoadingImage {...image.responsive} src={image.src} alt={image.alt}
        sizes={comparison ? '(max-width: 699px) 92vw, 20vw' : '(max-width: 1023px) 94vw, 39vw'}
        wrapperClassName="proposal-evidence-figure__image-wrap"
        className="proposal-evidence-figure__image"
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'} />
      <span className="proposal-evidence-figure__zoom" aria-hidden="true"><Maximize2 size={15} /></span>
    </button>
    {label && <figcaption className="proposal-evidence-figure__label">{label}</figcaption>}
  </figure>
);

const EvidenceFigure: React.FC<{ card: IndexedCard; onOpen: (index: number) => void; showStudyTitle: boolean }> = ({ card, onOpen, showStudyTitle }) => (
  <article className={'proposal-evidence-card' + (card.layout ? ' proposal-evidence-card--' + card.layout : '')}
    data-evidence-card={card.id} tabIndex={-1} aria-label={card.title}>
    <div className="proposal-evidence-card__figures">
      {card.images.map((image, index) => (
        <GalleryImage key={image.src} image={image} label={image.label} comparison={card.layout === 'comparison'}
          eager={card.imageStart === 0 && index === 0} onOpen={() => onOpen(card.imageStart + index)} />
      ))}
    </div>
    {/* Source labels distinguish runtime captures from design evidence, including reconstructed history. */}
    {(showStudyTitle || card.source !== 'Product screenshot') && <p className="proposal-evidence-card__provenance">
      {showStudyTitle && <strong>{card.title}</strong>}
      <span>{card.source}</span>
    </p>}
  </article>
);

export const PortfolioProductGallery: React.FC<{ images: ProjectImage[]; onOpen: (index: number) => void }> = ({ images, onOpen }) => (
  <section className="proposal-evidence proposal-evidence--product-only" aria-label="Product gallery">
    <div className="proposal-evidence__group">
      {images.map((image, index) => (
        <article key={image.src} className="proposal-evidence-card">
          <div className="proposal-evidence-card__figures">
            <GalleryImage image={image} eager={index === 0}
              label={/original release/i.test(image.caption ?? '') ? 'Original release' : undefined}
              onOpen={() => onOpen(index)} />
          </div>
        </article>
      ))}
    </div>
  </section>
);

export const PortfolioEvidence: React.FC<{
  proposal: PortfolioProposal;
  onOpen: (index: number) => void;
  request: EvidenceRequest | null;
  variant: 'desktop' | 'mobile';
  active: EvidenceGroup['id'];
  onActive: (id: EvidenceGroup['id']) => void;
}> = ({ proposal, onOpen, request, variant, active, onActive }) => {
  const groups = useMemo(() => indexGroups(proposal.groups).filter(g => g.cards.length), [proposal]);
  const rootRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = groups.find(g => g.id === active) ?? groups[0];
  const scroll = (target: HTMLElement) => {
    const root = rootRef.current;
    if (!root || root.offsetWidth === 0) return;
    const rail = root.closest<HTMLElement>('.project-detail-aside__rail');
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    if (rail) {
      const top = target.getBoundingClientRect().top - rail.getBoundingClientRect().top + rail.scrollTop - (headerRef.current?.offsetHeight ?? 0) - 8;
      rail.scrollTo({ top: Math.max(0, top), behavior: behavior as ScrollBehavior });
    } else target.scrollIntoView({ behavior: behavior as ScrollBehavior, block: 'start' });
    target.focus({ preventScroll: true });
  };
  const openGroup = (id: EvidenceGroup['id']) => {
    onActive(id);
    pending.current = null;
    rootRef.current?.closest<HTMLElement>('.project-detail-aside__rail')?.scrollTo({ top: 0, behavior: 'auto' });
  };
  function handleKey(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % groups.length; break;
      case 'ArrowLeft': next = (index + groups.length - 1) % groups.length; break;
      case 'Home': next = 0; break;
      case 'End': next = groups.length - 1; break;
      default: return;
    }
    event.preventDefault();
    openGroup(groups[next].id);
    tabRefs.current[next]?.focus();
  }
  // Decision links select the matching tab and focus the visible evidence article.
  useEffect(() => {
    if (!request || !rootRef.current || rootRef.current.offsetWidth === 0) return;
    const group = groups.find(g => g.cards.some(c => c.id === request.cardId));
    if (!group) return;
    pending.current = request.cardId;
    onActive(group.id);
  }, [request, groups, onActive]);
  useEffect(() => {
    if (!pending.current) return;
    const cardId = pending.current;
    if (!selected?.cards.some(c => c.id === cardId)) return;
    const id = requestAnimationFrame(() => {
      const card = rootRef.current?.querySelector<HTMLElement>(`[data-evidence-card="${cardId}"]`);
      if (card) {
        pending.current = null;
        scroll(card);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [active, request, groups, variant]);
  if (!selected) return null;
  const tabLabel = (id: EvidenceGroup['id']) => id === 'system' ? 'Design system' : id === 'product' ? 'Product' : 'Decisions';
  return (
    <section ref={rootRef} className={`proposal-evidence proposal-evidence--${variant}`} aria-label="Design evidence gallery">
      {groups.length > 1 && (
        <div ref={headerRef} className="proposal-evidence__nav">
          <div className="proposal-evidence__tabs" role="tablist" aria-label="Gallery categories">
            {groups.map((group, index) => (
              <button key={group.id} ref={node => { tabRefs.current[index] = node; }} type="button"
                id={`evidence-${variant}-tab-${group.id}`} role="tab"
                aria-selected={selected.id === group.id} aria-controls={`evidence-${variant}-panel-${group.id}`}
                tabIndex={selected.id === group.id ? 0 : -1}
                className={selected.id === group.id ? 'is-active' : ''}
                onClick={() => openGroup(group.id)} onKeyDown={event => handleKey(event, index)}>
                {tabLabel(group.id)}
              </button>
            ))}
          </div>
        </div>
      )}
      {groups.map(group => (
        <div data-evidence-group={group.id} className="proposal-evidence__group" key={group.id}
          id={`evidence-${variant}-panel-${group.id}`} role={groups.length > 1 ? 'tabpanel' : undefined}
          aria-labelledby={groups.length > 1 ? `evidence-${variant}-tab-${group.id}` : undefined}
          hidden={selected.id !== group.id}>
          {selected.id === group.id && group.cards.map((card,index) => <React.Fragment key={card.id}>
            {group.id==='system' && card.chapter && card.chapter!==group.cards[index-1]?.chapter && <h3 className="proposal-evidence__chapter" data-theme-chapter={card.chapter}>{card.chapter==='dark'?'Dark mode':card.chapter==='light'?'Light mode':'Figma workspace overview'}</h3>}
            <EvidenceFigure card={card} onOpen={onOpen} showStudyTitle={group.id !== 'product'||card.layout==='comparison'} />
          </React.Fragment>)}
        </div>
      ))}
    </section>
  );
};
