import React from 'react';
import { ArrowUpRight, Blocks, CalendarDays, ChartNoAxesCombined, Compass, Database, KeyRound, Layers3, Maximize2, Target, UsersRound, Workflow } from 'lucide-react';
import type { Project, ProjectImage } from '../types';
import { getPortfolioCover, getPortfolioProposal } from '../portfolioProposal';
import type { CaseStory } from '../portfolioStory';
import type { PresentationStory } from './presentationStories';
import { LoadingImage } from './LoadingImage';
import './presentation-review-v4.css';

type SlideContext = { openImage: (index: number) => void };
type Slide = { title: string; render: (context: SlideContext) => React.ReactNode };
type Figure = { image: ProjectImage; title: string; source?: string; chapter?:'dark'|'light'|'overview' };
const Frame: React.FC<{label:string; title:string; children:React.ReactNode; className?:string}> = ({label,title,children,className=''}) => (
  <section className={`review-deck-slide ${className}`}>
    <header className="review-deck-heading"><p>{label}</p><h1 data-presentation-title="true" tabIndex={-1}>{title}</h1></header>
    <div className="review-deck-body">{children}</div>
  </section>
);
const Fact: React.FC<{title:string; children:React.ReactNode; icon?:React.ReactNode}> = ({title,children,icon}) => (
  <article className="review-deck-fact"><h2>{icon}{title}</h2><p>{children}</p></article>
);
function MetricIcon({label}:{label:string}) {
  const Icon=/accounts/i.test(label)?KeyRound:/agents|clients|users/i.test(label)?UsersRound:/records|sources|integrations/i.test(label)?Database:/weeks|delivery|production|prototype/i.test(label)?CalendarDays:/components|variants|widget/i.test(label)?Blocks:/conversion|activity|CSAT|issues/i.test(label)?ChartNoAxesCombined:Layers3;
  return <Icon size={19} aria-hidden="true"/>;
}
const Metrics: React.FC<{stats:NonNullable<CaseStory['metrics']>}> = ({stats}) => (
  <dl className="review-deck-metrics" style={{'--metric-count':stats.length} as React.CSSProperties}>{stats.map(stat=><div key={stat.label}><dt>{stat.label}</dt><dd><MetricIcon label={stat.label}/>{stat.value}</dd></div>)}</dl>
);

/** The local review uses the same scannable story and proven gallery assets as
 * the case detail. The long original deck stays untouched outside dev mode. */
export function createReviewDeck(project:Project, story:CaseStory, original:PresentationStory):{slides:Slide[]; images:ProjectImage[]} {
  const proposal=getPortfolioProposal(project.id),cover=getPortfolioCover(project);
  const media=(id:'product'|'decisions'|'system'):Figure[]=>proposal?.groups.find(group=>group.id===id)?.cards.flatMap(card=>card.images.map(image=>({image,title:card.title,source:card.source,chapter:card.chapter})))??[];
  const originals=project.images.map(image=>({image,title:image.caption??image.alt,source:'Original release'}));
  const product=media('product').length?media('product'):originals;
  const decisions=media('decisions');
  const system=media('system');
  const unique=(items:Figure[])=>[...new Map(items.map(item=>[item.image.src,item])).values()];
  const images=unique(proposal?[...product,...decisions,...system]:originals).map(item=>item.image);
  const stats=story.metrics??proposal?.stats??[];
  const renderFigure=(figure:Figure,openImage:(index:number)=>void,caption=true)=>(
    <figure key={figure.image.src} className="review-deck-figure">
      <button type="button" aria-label={`Open ${figure.title} at full resolution`} onClick={()=>openImage(images.findIndex(x=>x.src===figure.image.src))} className="review-deck-image">
        <LoadingImage src={figure.image.src} {...figure.image.responsive} alt={figure.image.alt} sizes="(max-width: 700px) 92vw, 58vw" wrapperClassName="review-deck-image-wrap" className="review-deck-img" loading="eager" />
        <span className="review-deck-zoom" aria-hidden="true"><Maximize2 size={16}/></span>
      </button>
      {caption&&<figcaption>{figure.title}{figure.chapter==='dark'||figure.chapter==='light'?<span>{figure.chapter==='dark'?'Dark mode':'Light mode'} · {figure.source}</span>:figure.source&&<span>{figure.source}</span>}</figcaption>}
    </figure>
  );
  const figures=(items:Figure[],openImage:(i:number)=>void)=><div className={`review-deck-figures ${items.length===1?'is-single':''}`}>{items.map(item=>renderFigure(item,openImage))}</div>;
  const focusDecision=decisions.find(item=>!/native workspace/i.test(item.source??''))??decisions[0];
  const primaryDecision=focusDecision?decisions.filter(item=>item.title===focusDecision.title).slice(0,2):product.slice(Math.min(1,product.length-1),Math.min(1,product.length-1)+1);
  const darkSpecimen=system.find(item=>item.chapter==='dark'),lightSpecimen=system.find(item=>item.chapter==='light'&&item.title===darkSpecimen?.title)??system.find(item=>item.chapter==='light');
  const systemFigures=darkSpecimen&&lightSpecimen?[darkSpecimen,lightSpecimen]:system.length ? system.filter((item,i)=>i===0||item.image.src!==system[0].image.src).slice(0,2) : product.slice(Math.max(0,product.length-2));
  const slides:Slide[]=[
    {title:story.title,render:()=> <section className="review-deck-slide review-deck-cover">
      <div className="review-deck-cover-copy"><p className="review-deck-category">{story.category}</p><h1 data-presentation-title="true" tabIndex={-1}>{story.title}</h1><p className="review-deck-intro">{story.preview}</p><p className="review-deck-role">{project.role} · {project.duration}</p></div>
      {cover&&<LoadingImage src={cover.compactSrc??cover.src} {...(!cover.compactSrc?cover.responsive:{})} alt={cover.alt} wrapperClassName="review-deck-cover-media" className="review-deck-cover-photo" loading="eager" fetchPriority="high" />}
    </section>},
    {title:'Problem',render:()=> <Frame label="01 · Context" title="The problem"><div className="review-deck-pair"><Fact title="Problem" icon={<Target size={18}/>}>{story.problem}</Fact><Fact title="Challenge" icon={<Compass size={18}/>}>{story.challenge}</Fact></div><p className="review-deck-insight">{original.insight}</p></Frame>},
    {title:'My contribution',render:()=> <Frame label="02 · Role & method" title="How I approached it"><div className="review-deck-pair"><Fact title="My contribution" icon={<Workflow size={18}/>}>{story.contribution}</Fact><Fact title="Method" icon={<Compass size={18}/>}>{story.method}</Fact></div><div className="review-deck-tools"><h2>Tools</h2><ul>{project.tools.slice(0,7).map(tool=><li key={tool}>{tool}</li>)}{proposal&&!project.tools.slice(0,7).includes('Figma')&&<li>Figma · documentation</li>}</ul></div></Frame>},
    {title:'Key decision',render:({openImage})=> <Frame label="03 · Product decision" title="The key design decision" className="review-deck-decision"><p className="review-deck-insight">{story.decision}</p>{figures(primaryDecision,openImage)}</Frame>},
    {title:'Product',render:({openImage})=> <Frame label="04 · Product" title="The experience" className="review-deck-media-slide">{figures(product.slice(0,2),openImage)}</Frame>},
    {title:system.length?'Design system':'Design details',render:({openImage})=> <Frame label={system.length?'05 · Design system':'05 · Design details'} title={system.length?'Reusable visual foundations':'The details that matter'} className="review-deck-media-slide"><p className="review-deck-quiet-note">{system.length?'Figma component studies and current design documentation.':'Detail from the original project gallery.'}</p>{figures(systemFigures,openImage)}</Frame>},
    {title:'Results',render:()=> <Frame label="06 · Outcome" title="What I delivered" className="review-deck-outcomes">{stats.length>0&&<Metrics stats={stats}/>}<p className="review-deck-insight">{story.delivered}</p>{original.stillToValidate.length>0&&<section className="review-deck-validation"><h2><ArrowUpRight size={17}/> Still to validate</h2><p>{original.stillToValidate.slice(0,2).join(' · ')}</p></section>}</Frame>},
  ];
  return {slides,images};
}
