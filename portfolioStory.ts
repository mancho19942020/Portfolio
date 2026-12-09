import { APPROVED_PORTFOLIO } from './portfolioRelease';
// Recruiter-first summaries for the portfolio; narrative sources remain in
// constants.ts, caseStudies2026.ts and the private design-evidence documentation.
import type { Project } from './types';
export type CaseStory = {
  title: string;
  category: string;
  preview: string;
  homeHighlight?: { value: string; label: string; context: string };
  problem: string;
  contribution: string;
  challenge: string;
  method: string;
  decision: string;
  delivered: string;
  metrics?: { value: string; label: string }[];
  metricLabel?: string;
  metricNote?: string;
};

const stories: Record<string, CaseStory> = {
  wenvue: {
    title: 'wenvue / AI agent workspace',
    category: 'Productivity',
    preview: 'I designed and built a macOS workspace for supervising AI agents.',
    homeHighlight: { value: '60+', label: 'agents across 5 accounts', context: 'One workspace to coordinate parallel AI work.' },
    problem: 'Managing several coding agents meant switching chats, tracking permissions and reading long logs. Dense conversations added unnecessary visual load.',
    contribution: 'I defined the experience, designed the visual system and directed AI coding agents to build and test it.',
    challenge: 'Keep agents running independently while making human approvals and progress clear.',
    method: 'Daily personal use, code-first design, working prototypes, visual review and automated checks.',
    decision: 'Separate focused reading from supervision: centered conversations, progressive disclosure, independent approvals, cross-account delegation, guided connections and checked results across desktop and phone.',
    delivered: 'In my own workflow, I coordinate 60+ agents across 5+ AI accounts (Claude, Codex and Kimi) from one installable macOS workspace. Broader adoption is not measured.',
    metricLabel: 'Personal workflow · Claude, Codex and Kimi',
    metrics: [{ value: '60+', label: 'Agents in parallel' }, { value: '5+', label: 'AI accounts' }],
  },
  '8020-roof': {
    title: '8020ROOF / Self-serve property marketing',
    category: 'Property marketing',
    preview: 'I designed and built self-serve property marketing for roofing companies.',
    homeHighlight: { value: '100M+', label: 'property records', context: 'From manual property lists to a live platform used by clients in six weeks.' },
    problem: 'Roofing clients relied on monthly property lists assembled, scored and split by hand.',
    contribution: 'I researched client needs, designed the workflows and shared components, built production UI and refined it with client feedback.',
    challenge: 'A three-person team needed to expose a large property database safely across clients and counties.',
    method: 'Market research, client interviews, workflow mapping, shared components, AI-assisted development and client testing.',
    decision: 'Connect property research, buying criteria and campaign release so users can qualify, distribute and review lists.',
    delivered: 'In six weeks, we launched a self-serve property marketing platform for clients, built on a database of 100M+ property records. It remains live for internal and external users. Source-data quality has limited broader adoption; the data engineering team is working on improvements.',
    metricLabel: 'Delivered scope',
    metrics: [{ value: '100M+', label: 'Property records' }, { value: '6 weeks', label: 'To production' }],
    metricNote: 'Live for internal and external clients. Source-data quality has limited broader adoption; data engineering is working on improvements.',
  },
  phoenix: {
    title: 'Phoenix / Multi-brand design system',
    category: 'Design system',
    preview: 'I unified separate brand experiences into one shared design system.',
    homeHighlight: { value: '79', label: 'components · 260+ variants', context: 'One design system across four brands.' },
    problem: 'Copied interface components drifted across products, themes and brands.',
    contribution: 'I audited the interfaces, aligned the shared architecture and built a live catalog with quality checks.',
    challenge: 'Existing apps needed gradual adoption without losing brand identity or accessibility.',
    method: 'Component inventory, contrast checks, shared token and variant design, incremental adoption and code review.',
    decision: 'Share component behavior and state; express brand and theme differences through semantic roles.',
    delivered: 'Four brands and two themes use a shared foundation. 64 duplicate component files retired; a live catalog documents the system.',
  },
  ask: {
    title: 'Ask / Internal knowledge assistant',
    category: 'Knowledge management',
    preview: 'I designed and built an internal assistant that answers questions with source-linked evidence.',
    homeHighlight: { value: '3', label: 'knowledge sources, one answer', context: 'Internal knowledge, tasks and ownership in one search.' },
    problem: 'Employees had to search separate tools for tasks, documentation and ownership.',
    contribution: 'I designed typed answers, source attribution and uncertainty states, and directed implementation and evaluation.',
    challenge: 'Answers had to respect source boundaries, work with ambiguity and never present a weak match as fact.',
    method: 'Realistic employee questions, feedback, structured retrieval, interface iteration and regression cases.',
    decision: 'Keep each source separate, highlight the exact evidence and put uncertainty before the document title.',
    delivered: 'Company-only deployment with three-source retrieval; 599 regression cases documented in the repository. Usage and time savings remain unmeasured.',
    metricLabel: 'Delivered scope',
    metrics: [{ value: '3', label: 'Knowledge sources' }],
  },
  'habi-funnels': {
    title: 'Habi / Smart funnel',
    category: 'Growth & acquisition',
    preview: 'I redesigned the mobile acquisition funnel to improve qualified conversion.',
    homeHighlight: { value: '+30%', label: 'qualified conversion', context: 'Reduced the mobile funnel from 11 screens to 7.' },
    problem: 'A long mobile registration flow caused abandonment before users saw the value of finishing.',
    contribution: 'I analyzed drop-off, redesigned the flow with Product and Marketing, and tested variants.',
    challenge: 'Ask less of mobile users without sacrificing qualification data.',
    method: 'Behavioral analytics, drop-off analysis, mobile-first design, progressive disclosure and A/B testing.',
    decision: 'Infer data where possible, make value clear earlier and replace dense forms with shorter steps.',
    delivered: 'Qualified lead conversion increased 30%. The flow decreased from 11 screens to 7; longer-term lead quality still needs follow-up.',
    metricLabel: 'Measured results',
    metrics: [{ value: '+30%', label: 'Qualified conversion' }, { value: '11 → 7', label: 'Funnel screens' }],
  },
  '8020-metrics-hub': {
    title: 'Metrics Hub / Operational intelligence',
    category: 'Analytics',
    preview: 'I built an operational intelligence workspace for business teams.',
    homeHighlight: { value: '140+', label: 'widgets · 9 source integrations', context: 'Operational intelligence across product, revenue and data quality.' },
    problem: 'Product, Customer Success and Operations depended on partial evidence scattered across disconnected systems.',
    contribution: 'I interviewed teams, mapped data ownership, designed reusable metric views and built frontend and backend layers with AI assistance.',
    challenge: 'Unify different data access models using existing infrastructure, with safe access for nontechnical users.',
    method: 'Business-team interviews, source mapping, information architecture, widget design and monitoring real issues.',
    decision: 'Organize flexible widgets in a role-aware workspace with consistent defaults and three levels of navigation.',
    delivered: 'Now supports 143 distinct catalogued widget types across 35 widget catalogs. The platform helped recover mail revenue and API activity increased 3× after five blockers were fixed.',
    metricLabel: 'Delivered scope and observed result',
    metrics: [{ value: '9', label: 'Source integrations' }, { value: '143', label: 'Catalogued widget types' }, { value: '3×', label: 'API activity after fixes' }],
  },
  '8020-property-list': {
    title: 'Investor decision experience',
    category: 'Real estate investing',
    preview: 'I redesigned buying criteria and property evaluation for investors.',
    homeHighlight: { value: '+50%', label: 'property experience DAU', context: 'Connected buying rules and property evaluation.' },
    problem: 'Investors struggled to configure buying rules and used external tools to evaluate properties.',
    contribution: 'I investigated churn, support and usage, redesigned the two connected experiences and defined release measures.',
    challenge: 'Simplify complex rules and large datasets while preserving legacy compatibility.',
    method: 'Churn feedback, support escalations, usage research, competitor analysis and shared Kairo patterns.',
    decision: 'Preview buying-rule effects and show the property score, distress, history and strategy fit near decisions.',
    delivered: 'The property experience recorded higher daily activity, positive CSAT and fewer reported issues. BuyBox setup, error and support targets remain unvalidated.',
    metricLabel: 'Measured property-experience results',
    metrics: [{ value: '+50%', label: 'Daily active users' }, { value: '70%+', label: 'Positive CSAT' }, { value: '~80%', label: 'Fewer reported issues' }],
  },
  '8020-dm-campaign': {
    title: 'Direct mail campaign automation',
    category: 'Marketing automation',
    preview: 'I designed guided campaigns triggered by data updates or list delivery.',
    problem: 'Investors relied on fragmented vendors and manual coordination to send direct mail.',
    contribution: 'I researched needs, aligned feasibility, and designed onboarding, configuration, safeguards and performance views.',
    challenge: 'Automate across different events and list types while exposing rules, costs and delivery status.',
    method: 'Stakeholder and investor research, benchmark analysis, guided flow design and a measurement plan.',
    decision: 'Combine RapidResponse (data updates) and SmartDrop (list delivery) in one guided campaign experience.',
    delivered: 'Both automation types supported in the campaign experience; measurement and A/B testing plans established. Adoption impact is not verified.',
    metricLabel: 'Design scope',
    metrics: [{ value: '2', label: 'Campaign automation types' }],
  },
  'freelance-1': {
    title: 'Now App / Movie choice concept',
    category: 'Entertainment',
    preview: 'I designed a guided mobile concept to reduce streaming choice overload.',
    problem: 'Viewers spent too long browsing because recommendations felt overwhelming or untrustworthy.',
    contribution: 'I interviewed viewers, synthesized findings and designed a guided mobile prototype.',
    challenge: 'Explore a focused decision flow in one week without treating a concept as a launched product.',
    method: 'Qualitative interviews, competitor review, behavior patterns, information architecture and prototype design.',
    decision: 'Offer a short, low-branching path to a recommendation instead of an endless content catalog.',
    delivered: 'A one-week concept and validation plan. Choosing in about 30 seconds was the hypothesis, not a measured result; no launch.',
    metricLabel: 'Concept scope',
    metrics: [{ value: '1 week', label: 'Concept and prototype' }],
  },
};

/** Approved concise case summaries. */
export const getCaseStory = (id: string): CaseStory | undefined => APPROVED_PORTFOLIO ? stories[id] : undefined;

/** Current refresh of the Metrics Hub's deeper narrative. Keep its original
 * release screenshots and historical impact, but label current source scope. */
export const getReviewProject = (project: Project): Project => {
  if (!APPROVED_PORTFOLIO || project.id !== '8020-metrics-hub') return project;
  const n=project.narrative;
  return {
    ...project,
    showcaseTitle: stories[project.id].title,
    showcasePreview: stories[project.id].preview,
    caseStudySnapshot: project.caseStudySnapshot && {...project.caseStudySnapshot,
      businessProblem:'Business-critical evidence was distributed across disconnected systems, leaving teams with incomplete views.',
      observedImpact:'The initial connected view exposed a mail-provider conflict, restoring volume and revenue after resolution. Properties API activity rose 3× after five blockers were fixed. The current source documents 143 distinct catalogued widget types.'},
    narrative:{...n,
      introduction:{...n.introduction,summary:'I designed and built an operational intelligence workspace that expanded from an initial six-source implementation to nine documented source integration paths. It covers product analytics, campaign health, billing and revenue, task execution, SLA and data quality.'},
      role:{...n.role,responsibilities:n.role.responsibilities.map(t=>t.replace('across six systems','across the underlying data systems'))},
      challenge:{...n.challenge,painPoints:n.challenge.painPoints.map(t=>t.replace('across six systems','across disconnected systems'))},
      approach:n.approach.map(t=>t.replace('Connected six data sources','Connected multiple data sources')),
      outcome:[
        'Nine documented integration paths: two BigQuery feeds, Aurora, DynamoDB, billing, provider reconciliation, Firestore, Drive and Sticker Price (with sample fallback when unconfigured).',
        '143 distinct catalogued widget types across 35 explicit widget catalogs in the current source.',
        ...n.outcome.slice(2),
      ],
      chapters:n.chapters?.map(chapter=>chapter.label==='Act 01'?{...chapter,title:'Fragmented systems separated the business story'}:chapter.label==='Act 02'?{...chapter,highlights:chapter.highlights?.map(t=>t.replace('Six sources aligned','Initially six sources aligned'))}:chapter.label==='Act 03'?{
        ...chapter,title:'Shared patterns scale to 140+ widgets',
        paragraphs:['I designed a three-level navigation model and configurable widget workspace so nontechnical teams could investigate data without relearning the interface.','The current catalog contains 143 distinct types across 35 explicit catalogs, spanning analytics, campaign operations, revenue, task boards, SLA, data quality and newer feature views.'],
        highlights:['Role-aware navigation and shared visual grammar','Reusable scorecards, charts and tables','Distinct source ownership and freshness'],
      }:chapter),
    },
    images:project.images.map((image,index)=>{
      const labels=['Platform overview','Product analytics & feature usage','Campaign conversion funnel','Semantic design tokens','Integration status','Engagement call reports','Contextual feedback form','Feedback triage'];
      const label=labels[index] ?? image.alt;
      return {...image,alt:label,caption:`${label} · original release`};
    }),
  };
};
