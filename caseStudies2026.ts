import type { Project, ProjectImage } from './types';
import wenvueCover from './assets/projects/wenvue/cover-mockup.webp';
import wenvueCompactCover from './assets/projects/wenvue/cover-compact.webp';
import wenvueWide384 from './assets/projects/wenvue/cover-wide-384.webp';
import wenvueWide768 from './assets/projects/wenvue/cover-wide-768.webp';
import wenvueWide1152 from './assets/projects/wenvue/cover-wide-1152.webp';
import wenvueCompact192 from './assets/projects/wenvue/cover-compact-192.webp';
import wenvueCompact256 from './assets/projects/wenvue/cover-compact-256.webp';
import wenvueCompact384 from './assets/projects/wenvue/cover-compact-384.webp';
import wenvueCompact512 from './assets/projects/wenvue/cover-compact-512.webp';
import wenvueCompact768 from './assets/projects/wenvue/cover-compact-768.webp';
import askCover from './assets/projects/ask/cover-mockup.webp';
import askCompactCover from './assets/projects/ask/cover-compact.webp';
import askWide384 from './assets/projects/ask/cover-wide-384.webp';
import askWide768 from './assets/projects/ask/cover-wide-768.webp';
import askWide1152 from './assets/projects/ask/cover-wide-1152.webp';
import askCompact192 from './assets/projects/ask/cover-compact-192.webp';
import askCompact256 from './assets/projects/ask/cover-compact-256.webp';
import askCompact384 from './assets/projects/ask/cover-compact-384.webp';
import askCompact512 from './assets/projects/ask/cover-compact-512.webp';
import askCompact768 from './assets/projects/ask/cover-compact-768.webp';
import property01 from './assets/projects/property-list/01.webp';
import property02 from './assets/projects/property-list/02.webp';
import property03 from './assets/projects/property-list/03.webp';
import property04 from './assets/projects/property-list/04.webp';
import property05 from './assets/projects/property-list/05.webp';
import property06 from './assets/projects/property-list/06.webp';
import buybox01 from './assets/projects/buybox/01.webp';
import buybox02 from './assets/projects/buybox/02.webp';
import buybox03 from './assets/projects/buybox/03.webp';
import buybox04 from './assets/projects/buybox/04.webp';
import buybox05 from './assets/projects/buybox/05.webp';
import buybox06 from './assets/projects/buybox/06.webp';

// Full-resolution evidence for zooming; size-matched previews for the rails.
const tourAssets = import.meta.glob<string>(
  ['./assets/projects/wenvue/tour/*.webp', './assets/projects/ask/tour/*.webp'],
  { eager: true, query: '?url', import: 'default' }
);
function tourImage(project: 'wenvue' | 'ask', name: string, caption: string, alt: string): ProjectImage {
  const path = `./assets/projects/${project}/tour/${name}`;
  const src = tourAssets[`${path}.webp`];
  return {
    src, caption, alt,
    responsive: {
      width: 3200,
      height: 2000,
      srcSet: [640, 1280, 1920].map(width => `${tourAssets[`${path}-${width}.webp`]} ${width}w`).concat(`${src} 3200w`).join(', ')
    }
  };
}

export const WENVUE: Project = {
  id: 'wenvue',
  title: 'wenvue',
  showcaseTitle: 'I built the workspace I needed to manage AI agents.',
  showcasePreview: 'A functioning Mac app, built entirely in code with multiple AI agents. One workspace to run, direct and review agent teams without watching every terminal.',
  subtitle: 'Direct many agents. Manage less.',
  category: 'Independent',
  type: 'AI-native desktop product · zero-to-one',
  role: 'Product designer & design engineer',
  duration: 'November 2026 · ongoing',
  tools: ['Claude Code', 'Codex', 'Electron', 'React', 'TypeScript', 'Tailwind CSS', 'Radix UI', 'React Flow', 'Playwright', 'Vitest'],
  tags: ['AI orchestration', 'Design engineering', 'Design system', 'Human-in-the-loop', 'macOS'],
  thumbnailGradient: 'from-lime-950 to-zinc-900',
  coverImage: { src: wenvueCover, compactSrc: wenvueCompactCover, compactSrcSet: `${wenvueCompact192} 192w, ${wenvueCompact256} 256w, ${wenvueCompact384} 384w, ${wenvueCompact512} 512w, ${wenvueCompact768} 768w, ${wenvueCompactCover} 1254w`, responsive: { width: 1774, height: 887, srcSet: `${wenvueWide384} 384w, ${wenvueWide768} 768w, ${wenvueWide1152} 1152w, ${wenvueCover} 1774w` }, alt: 'Dark wenvue agent workspace with lime-green accents on a laptop under moss-green studio lighting' },
  caseStudySnapshot: {
    businessProblem: 'As I started directing several coding agents at once, context switching, repeated approvals and fragmented results became the bottleneck.',
    discoveryAndConstraints: 'My own daily multi-agent workflow was the starting point. Agents needed to keep running independently of the interface, and decisions needed to remain with the person.',
    keyDesignDecision: 'Separate execution from supervision: a continuous workspace, a live team map, interruptible approvals and result cards backed by checks.',
    observedImpact: 'An installable macOS application is working with Claude Code and Codex. The product is being used and iterated in my own workflow; broader adoption is not yet measured.'
  },
  narrative: {
    introduction: { company: 'Independent project', industry: 'Developer tools · AI', year: '2026', summary: 'I designed and built wenvue, a native-feeling workspace for coordinating AI coding agents. Instead of designing screens and handing them off, I shaped the product directly in code with AI collaborators: interaction, visual identity, reusable components, working features and quality checks. The gallery uses scripted examples from the real application.' },
    role: { title: 'Product designer & design engineer', responsibilities: [
      'Identified friction in my daily multi-agent workflow and defined the product’s jobs, principles and scope.',
      'Directed multiple AI coding agents with clear briefs, milestones and review criteria; made product and design decisions myself.',
      'Built a coherent design system in code: semantic tokens, components, themes, typography, materials, motion and interaction states.',
      'Iterated on the actual running application, from agent management and team orchestration to review, notifications and recovery.',
      'Reviewed visual evidence and automated checks before accepting changes.'
    ], collaborators: ['Claude Code agents', 'Codex agents'] },
    challenge: { summary: 'The work of managing AI grows with the number of agents. The challenge was to create a calmer supervision model without hiding meaningful decisions.', painPoints: ['Constant tab switching', 'Interruptions for approvals', 'Unclear relationships between agents', 'Reviewing work through long transcripts'], constraints: ['Local macOS app', 'Existing AI accounts and workflows', 'Agents must run independently of view changes', 'Human approval for meaningful decisions'], insights: ['Status should be visible at a glance', 'Delegate coordination, not accountability', 'Results matter more than technical activity'] },
    approach: ['Design around agent state instead of chat tabs', 'Use a live map to make dependencies and messages visible', 'Build opt-in team delegation and approval cards', 'Make reported results understandable with screenshots and checks', 'Enforce a shared design system in code and test real interactions'],
    outcome: ['Installable macOS application with Claude Code and Codex support', 'Live tabs, grid and agent map, with manager-led teams', 'Floating approval cards and result reviews', 'Light and dark themes with code-based design-system checks', 'Personal dogfooding and ongoing iteration; no claimed external adoption metrics'],
    chapters: [
      { label: 'Act 01', title: 'More agents created a new design problem', paragraphs: ['Working with several agents in parallel made building faster, but supervising them took increasing attention. I needed to know who was working, who needed a decision and what was ready to review without monitoring every chat.'], highlights: ['Attention became the bottleneck', 'Start with my own real workflow'] },
      { label: 'Act 02', title: 'A workspace that keeps execution and supervision separate', paragraphs: ['Tabs serve focused work; a live grid serves parallel work; the map shows agent relationships and manager-led teams. The underlying agents continue running when the view changes. Files, a terminal, account usage and machine health are close at hand, so the workspace supports delivery as well as conversation.'], highlights: ['Multiple agents, one workspace', 'The map makes teamwork visible'] },
      { label: 'Act 03', title: 'Keep the human in the decision loop', paragraphs: ['An agent can ask for a decision while I work elsewhere. Plans make milestones legible; result cards replace raw logs with an explanation, checks and visual evidence. A screen-region question can also start from another app, and native notifications let the person respond without returning to the workspace. The product helps me judge work rather than just receive output.'], highlights: ['Explicit consent and approvals', 'Evidence-based review', 'Team delegation'] },
      { label: 'Act 04', title: 'The design system is the implementation', paragraphs: ['I built visual foundations and behaviors directly into the application: neutral light and dark themes, eight selectable accents, Manrope typography, semantic color roles, control states and motion. Agents use the same component rules; automated checks help catch drift.'], highlights: ['Semantic tokens and reusable components', 'Contrast, spacing and motion checks', 'No separate static handoff'] },
      { label: 'Act 05', title: 'From concept to a working desktop product', paragraphs: ['The application runs on macOS and includes an installer, an isolated scripted demo and end-to-end tests. I use it in my own work and continue to refine it. The screenshots show real application states with scripted example agents, not proposed screens.'], highlights: ['Working software, not just a prototype', 'Scripted examples cost no model usage', 'Broader usability and adoption remain to validate'] }
    ]
  },
  images: [
    tourImage('wenvue', 'grid', '01 · Four agent states', 'Parallel agents: working, waiting for permission, ready for review and idle'),
    tourImage('wenvue', 'connections', '02 · Connected agents', 'Live map with twelve sample agents in two teams and three message connections'),
    tourImage('wenvue', 'team', '03 · Manager-led teams', 'A manager can unfold the team member list and use recognizable team action buttons'),
    tourImage('wenvue', 'screen-capture', '04 · Ask from any screen', 'Sample-data tour: select a terminal error and attach the region to an agent question'),
    tourImage('wenvue', 'floating-approval', '05 · Approvals without switching apps', 'Sample-data tour: a floating permission card over another app'),
    tourImage('wenvue', 'accounts', '06 · Multiple AI accounts', 'Account settings with separate Claude Code and Codex accounts and usage'),
    tourImage('wenvue', 'appearance', '07 · Make it yours', 'Appearance settings with theme, Reading and Full width layouts, accent and translucency controls'),
    tourImage('wenvue', 'files', '08 · Agents and files, side by side', 'Agent conversation and actual project file editor open together'),
    tourImage('wenvue', 'usage', '09 · Account usage at a glance', 'Usage limits across multiple AI accounts'),
    tourImage('wenvue', 'health', '10 · Monitor Mac health', 'Machine health panel with memory, processor load, heat and disk capacity'),
    tourImage('wenvue', 'result', '11 · Review the evidence', 'Completed work with plain-language summary, changed files and verification checks in a centered reading lane')
  ]
};

export const ASK: Project = {
  id: 'ask',
  title: 'Ask / 8020REI',
  showcaseTitle: 'One question, three sources of truth.',
  showcasePreview: 'I turned fragmented team knowledge into a source-linked answer experience. A working AI-assisted internal tool that makes uncertainty visible instead of inventing certainty.',
  subtitle: 'An internal knowledge assistant designed around trust',
  category: '8020REI',
  type: 'AI-assisted search · internal tooling',
  role: 'Product designer & builder',
  duration: 'October 2026 · iterative',
  tools: ['Claude Code', 'Next.js', 'React', 'TypeScript', 'Jev', 'Firebase', 'Asana', 'Confluence'],
  tags: ['AI UX', 'Knowledge retrieval', 'Trust', 'Information architecture', 'Evaluation'],
  thumbnailGradient: 'from-blue-950 to-zinc-900',
  coverImage: { src: askCover, compactSrc: askCompactCover, compactSrcSet: `${askCompact192} 192w, ${askCompact256} 256w, ${askCompact384} 384w, ${askCompact512} 512w, ${askCompact768} 768w, ${askCompactCover} 1254w`, responsive: { width: 1774, height: 887, srcSet: `${askWide384} 384w, ${askWide768} 768w, ${askWide1152} 1152w, ${askCover} 1774w` }, alt: 'Dark Ask interface on a titanium laptop with blue and violet studio lighting' },
  caseStudySnapshot: {
    businessProblem: 'Answers about work, documentation and ownership were scattered across different internal tools.',
    discoveryAndConstraints: 'An initial four-hour demo brief became a working internal tool. Answers had to respect source boundaries and be honest when information was missing.',
    keyDesignDecision: 'Make the answer a typed, source-linked result; distinguish a confirmed match from the closest available information.',
    observedImpact: 'The project reached a company-only deployment. The repository documents 599 regression cases during iteration; adoption and time savings are not yet established.'
  },
  narrative: {
    introduction: { company: '8020REI', industry: 'Internal AI tools · PropTech SaaS', year: '2026', summary: 'Ask connects a team’s tasks, documentation and operating-model knowledge through one natural-language question. I designed the answer experience around evidence, not a generic chatbot: a name, status, count or exact passage, linked back to where it came from. The gallery uses fictional records in the actual interface.' },
    role: { title: 'Product designer & builder', responsibilities: ['Shaped the initial demo into a working product concept.', 'Designed answer types, source attribution, uncertainty states and the interaction hierarchy.', 'Iterated using realistic employee questions, feedback and cases where answers were wrong.', 'Worked with AI coding agents to implement the interface and evaluation-driven refinements.'], collaborators: ['Product team', 'AI coding agents'] },
    challenge: { summary: 'A single conversational entry point must work for different types of information without blurring the distinction between a work record, a document and an ownership record.', painPoints: ['Knowledge spread across tools', 'Ambiguous questions', 'Answers that looked relevant but did not answer the question'], constraints: ['Company-only access', 'Respect source boundaries', 'No invented answers', 'Useful even when model access is unavailable'], insights: ['Show the answer before the document title when uncertainty matters', 'Highlight the precise evidence', 'A question can have more than one relevant source'] },
    approach: ['Use structured answer types rather than one generic chat response', 'Route questions to the appropriate source and keep parallel responses separate', 'Highlight the matching evidence and surface uncertainty', 'Turn failed questions into regression cases'],
    outcome: ['Working company-only deployment', 'Three-source retrieval implemented in the project', 'Structured answers and explicit closest-match and no-answer states', '599 regression cases documented in the repository at the October iteration', 'No measured adoption or time-saving claim'],
    chapters: [
      { label: 'Act 01', title: 'Knowledge was distributed across tools', paragraphs: ['The brief began as a four-hour demo. Instead of asking employees to learn another navigation structure, we explored one question box for tasks, processes and ownership.'], highlights: ['Asana, Confluence and operating-model records'] },
      { label: 'Act 02', title: 'The answer should fit the question', paragraphs: ['A status needs a status, a count needs a number and a process needs the relevant passage. Structured retrieval can answer without a model writing a response; AI-assisted interpretation can help resolve ambiguity.'], highlights: ['Typed answer patterns', 'Source-linked evidence'] },
      { label: 'Act 03', title: 'Make uncertainty impossible to miss', paragraphs: ['When a page only comes close, the verdict appears before the document title. Matching text is highlighted so users can judge whether the source actually answers their question. Multiple sources remain separate rather than being synthesized into unsupported claims.'], highlights: ['Closest match is not a confirmed answer', 'Explicit no-answer states'] },
      { label: 'Act 04', title: 'Evaluate behavior, not just screens', paragraphs: ['Questions that returned the wrong result became regression cases. The repository documents 599 such cases after rounds of review; a working internal deployment exists. These are delivery and quality signals, not proof of business impact.'], highlights: ['Repeatable evaluation', 'Company-only access', 'Adoption still to validate'] }
    ]
  },
  images: [
    tourImage('ask', 'search', '01 · One question', 'Dark Ask search entry with natural-language example questions'),
    tourImage('ask', 'work', '02 · Find the work', 'Structured task results with varied statuses from fictional Asana records'),
    tourImage('ask', 'source', '03 · Trace the evidence', 'Parallel answers from three sources with highlighted evidence'),
    tourImage('ask', 'ownership', '04 · Understand ownership', 'Operating-model records reveal responsibility and ownership'),
    tourImage('ask', 'uncertainty', '05 · Be honest about uncertainty', 'Explicit no-match state when a source cannot answer the question')
  ]
};

export const INVESTOR_DECISIONS: Project = {
  id: '8020-property-list',
  title: 'Investor decision experience',
  showcaseTitle: 'From investment strategy to the right property.',
  showcasePreview: 'Two connected redesigns made the investment workflow clearer: configure buying criteria, then evaluate opportunities without leaving the product. Daily active users grew 50% on the property experience.',
  subtitle: 'BuyBox and property intelligence, one decision workflow',
  category: '8020REI',
  type: 'B2B SaaS · complex workflow redesign',
  role: 'Senior product designer',
  duration: '2025 · two related initiatives',
  tools: ['Figma', 'Figma Make', 'Heap', 'Clarity', 'Google Analytics', 'ChatGPT'],
  tags: ['Decision design', 'Information architecture', 'Data visualization', 'Retention'],
  thumbnailGradient: 'from-emerald-950 to-zinc-900',
  coverImage: { src: property01, alt: 'Property intelligence product preview' },
  caseStudySnapshot: {
    businessProblem: 'Investors struggled to define buying criteria and left the platform to evaluate the properties those criteria surfaced.',
    discoveryAndConstraints: 'Churn feedback, Customer Success escalations and usage research surfaced two related problems: configuration without guidance and property data without decision context.',
    keyDesignDecision: 'Guide strategy with preview and guardrails in BuyBox, then make the most valuable signals and buying-criteria fit visible in property exploration.',
    observedImpact: 'Property experience: +50% DAU, 70%+ positive post-interaction CSAT and approximately 80% fewer reported issues. BuyBox targets were defined, but not yet validated.'
  },
  narrative: {
    introduction: { company: '8020REI', industry: 'PropTech SaaS', year: '2025', summary: 'The BuyBox defines what investors want to buy; property intelligence helps them decide which opportunity is worth pursuing. I redesigned both surfaces around the same goal: help investors make more confident decisions inside the product. Daily active users increased 50% on the redesigned property experience.' },
    role: { title: 'Senior product designer', responsibilities: ['Investigated churn, support escalations, usage behavior and competing tools.', 'Aligned decision signals and buying rules with Product, Data, Engineering and Customer Success.', 'Redesigned configuration, exploration and evaluation with the Kairo design system.', 'Defined release targets and reviewed the measured property-experience results.'], collaborators: ['Product', 'Engineering', 'Data', 'Customer Success', 'Investors'] },
    challenge: { summary: 'The legacy workflow exposed powerful data and rules without enough guidance to make decisions confidently.', painPoints: ['Expert-only BuyBox configuration', 'Marketing needs disconnected from rules', 'External research to validate properties', 'Dense information and difficult filters'], constraints: ['Existing BuyBox compatibility', 'Large datasets', 'Framework migration'], insights: ['Investors need to understand the effect of their choices', 'Property score, distress, history and strategy fit belong close to decisions'] },
    approach: ['Guide strategy with modular rules, marketing needs, live volume previews and accessible warnings', 'Make property exploration flexible with saved views, smart search, filters and configurable columns', 'Prioritize the property signals that support opportunity assessment'],
    outcome: ['Property experience: +50% daily active users', '70%+ positive feedback in post-interaction CSAT', 'Approximately 80% fewer bugs and reported issues on the property experience', 'BuyBox targets: 20% faster setup, 80% fewer configuration errors, 50% fewer support tickets — not yet validated'],
    chapters: [
      { label: 'Act 01', title: 'Two sides of the same decision', paragraphs: ['Investors struggled with the rules defining their acquisition strategy, and copied property addresses into external tools to verify opportunities. Churn feedback and usage research revealed two connected barriers to value.'], highlights: ['Configuration without feedback', 'Evaluation outside the product'] },
      { label: 'Act 02', title: 'Make the strategy understandable', paragraphs: ['I reframed BuyBox as a guided decision flow. Modular rules, marketing needs, live estimated volume and explicit warnings show the consequences of configuration before a list is generated.'], highlights: ['Live previews and guardrails', 'Accessible, actionable warnings'] },
      { label: 'Act 03', title: 'Turn property data into a decision environment', paragraphs: ['The list became an exploration surface with configurable views, filters and search. The detail view prioritizes score, distress, historical trends and BuyBox fit so an investor can assess a property without losing context.'], highlights: ['Signal-first property details', 'Flexible list exploration', 'Shared Kairo patterns'] },
      { label: 'Act 04', title: 'Measure what changed, distinguish what is next', paragraphs: ['Daily active users increased 50% on the property experience, post-interaction CSAT was over 70% positive and reported issues fell by approximately 80%. BuyBox setup, errors and support-ticket targets were defined separately and still need post-release validation.'], highlights: ['+50% DAU on property experience', '70%+ positive CSAT', 'BuyBox targets are not measured results'] }
    ]
  },
  images: [
    { src: property02, alt: 'Property intelligence exploration interface' },
    { src: buybox01, alt: 'BuyBox strategy editor' },
    { src: buybox02, alt: 'BuyBox configuration flow' },
    { src: buybox03, alt: 'BuyBox rule configuration' },
    { src: buybox04, alt: 'BuyBox decision feedback' },
    { src: buybox05, alt: 'BuyBox rule and opportunity review' },
    { src: buybox06, alt: 'BuyBox editor details' },
    { src: property03, alt: 'Property view with key decision signals' },
    { src: property04, alt: 'Property details and historical data' },
    { src: property05, alt: 'Property exploration and filters' },
    { src: property06, alt: 'Property intelligence workflow' }
  ]
};
