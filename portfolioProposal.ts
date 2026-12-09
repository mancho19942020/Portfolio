import { APPROVED_PORTFOLIO } from './portfolioRelease';
import type { Project, ProjectImage } from './types';
import manifestJson from './portfolioProposalAssets.json';

type Asset = { file: string; width: number; height: number; sizes: { file: string; width: number }[] };
const manifest = manifestJson as Record<string, Asset>;
import { assetUrls } from './portfolioProposalAssetUrls';
const assetUrl = (file: string) => assetUrls[`./assets/projects/portfolio-proposal/${file}`];

export type EvidenceImage = ProjectImage & { label?: string };
export type EvidenceCard = {
  id: string;
  title: string;
  description: string;
  source: string;
  images: EvidenceImage[];
  layout?: 'comparison' | 'canvas' | 'portrait';
  chapter?: 'dark' | 'light' | 'overview';

};
export type EvidenceGroup = { id: 'product' | 'decisions' | 'system'; label: string; subtitle: string; cards: EvidenceCard[] };
export type PortfolioProposal = {
  scope: string;
  heroSummary: string;
  stats: { value: string; label: string }[];
  insight: string;

  decisions: { title: string; description: string; cardId: string }[];
  groups: EvidenceGroup[];
  showcasePreview?: string;
  cover?: ProjectImage;
};

function image(key: string, alt: string, label?: string): EvidenceImage {
  const a = manifest[key];
  return {
    src: assetUrl(a.file),
    alt, label,
    responsive: { width: a.width, height: a.height, srcSet: a.sizes.map((s) => `${assetUrl(s.file)} ${s.width}w`).join(', ') },
  };
}

// Ask’s synthetic tour captures use the current deployed renderer: all eight
// public assets were reverified byte-for-byte for the v5 review.
const tourAssets = import.meta.glob<string>(['./assets/projects/ask/tour/*.webp'], {eager:true,query:'?url',import:'default'});
function captured(project: 'ask', name:string, alt:string): EvidenceImage {
  const base=`./assets/projects/${project}/tour/${name}`;
  return {src:tourAssets[`${base}.webp`],alt,responsive:{width:3200,height:2000,
    srcSet:[640,1280,1920].map(w=>`${tourAssets[`${base}-${w}.webp`]} ${w}w`).concat(`${tourAssets[`${base}.webp`]} 3200w`).join(', ')}};
}

function deviceCover(project: 'wenvue' | 'ask', alt: string): ProjectImage {
  const wide = image(`${project}-cover-photo-wide`, alt);
  const compact = manifest[`${project}-cover-photo-compact`];
  return { ...wide, compactSrc: assetUrl(compact.file), compactSrcSet: compact.sizes.map(s => `${assetUrl(s.file)} ${s.width}w`).join(', ') };
}


const nativeBoard = (id:string,title:string,key:string,chapter:'dark'|'light'|'overview',description:string): EvidenceCard => ({
  id,title,chapter,description,source:chapter==='overview'?'Figma · native workspace':'Figma · native component study',layout:'canvas',images:[image(key,`${title} — editable Figma design documentation`)]
});

const product = (subtitle: string, cards: EvidenceCard[]): EvidenceGroup => ({ id: 'product', label: 'Product', subtitle, cards });
const decisions = (subtitle: string, cards: EvidenceCard[]): EvidenceGroup => ({ id: 'decisions', label: 'Decisions', subtitle, cards });
const system = (subtitle: string, cards: EvidenceCard[]): EvidenceGroup => ({ id: 'system', label: 'System', subtitle, cards });

const proposals: Record<string, PortfolioProposal> = {
  wenvue: {
    scope: 'The workspace as a visual system',
    heroSummary: 'I designed and built wenvue around a real problem in my own work: supervising several AI agents at once. A status-first workspace, focused reading, flexible panels and explicit approval moments keep attention on the decisions that matter. The product was built in code with AI collaborators; the native Figma studies make its visual system and interaction choices inspectable.',
    showcasePreview: 'A working macOS app for coordinating AI agents. Designed around attention, user control, and a reusable visual language.',
    cover: deviceCover('wenvue', 'Graphite notebook on a charcoal plinth displaying Wenvue’s real two-team agent map'),
    stats: [{ value: '35', label: 'Documented screen states' }, { value: '66', label: 'Button states' }, { value: '24', label: 'Appearance combinations' }],
    insight: 'Current code-first design documentation and interaction states in Figma.',

    decisions: [
      { title: 'Compare filled and outline controls', description: 'Compare a warm, filled-control exploration with the current restrained edge treatment and semantic status colors.', cardId: 'wenvue-direction' },
      { title: 'Design the approval flow', description: 'Design the entire path from work in progress to a permission request and review.', cardId: 'wenvue-approval' },
      { title: 'Reduce the cognitive load of long conversations', description: 'Center the reading lane and make wide tables, earlier prompts, team details and pending decisions accessible without losing context.', cardId: 'wenvue-reading-study' },
      { title: 'Define reusable control states', description: 'Define state, intent, theme and accent as reusable component properties, not screen-specific styling.', cardId: 'wenvue-system' },
    ],
    groups: [
      product('Verified application build · synthetic examples.', [
        { id:'wenvue-map',title:'Two teams, 12 working agents',source:'Product screenshot',description:'Two managers coordinate ten specialists in the current renderer.',images:[image('wenvue-map-runtime-v6','Current Wenvue team map with two managers, twelve sample agents and three message relays')] },
        { id:'wenvue-current',title:'Four agent states in one workspace',source:'Product screenshot',description:'Verified signed build, with working, review, approval and idle states.',images:[image('wenvue-grid-dark-v6','Current Wenvue grid, dark mode, four sample agents')] },
        { id:'wenvue-result-current',title:'Review the delivered work',source:'Product screenshot',description:'Result and verification details in a focused conversation.',images:[image('wenvue-result-dark-v6','Current focused Wenvue conversation with expanded result details and checks')] },
        { id:'wenvue-approval-current',title:'Human approvals',source:'Product screenshot',description:'The current permission request in its conversation context.',images:[image('wenvue-approval-dark-v6','Current Wenvue permission request in a focused conversation')] },
        { id:'wenvue-reading',title:'A calmer reading experience',source:'Product screenshot',description:'A centered reading lane keeps long replies easy to scan. Wide tables scroll inside the message instead of squeezing each column; prompt history jumps to the exact earlier message.',layout:'comparison',images:[image('wenvue-wide-table-dark-v6','Wide Markdown table scrolling within the centered reading lane','Scrollable table'),image('wenvue-prompt-history-dark-v6','Previous prompt card after navigating to the original user message','Prompt history')] },
        { id:'wenvue-approval-queue',title:'Review several pending approvals',source:'Product screenshot',description:'A nonmodal card lets a person move between independent requests without leaving the conversation.',images:[image('wenvue-permission-queue-dark-v6','Multiple pending approval requests with independent decision controls')] },
        { id:'wenvue-team-disclosure',title:'Team controls without the clutter',source:'Product screenshot',description:'Team details stay folded until needed; visible icon actions and member status remain accessible.',layout:'comparison',images:[image('wenvue-team-folded-dark-v6','Collapsed team summary with explicit action buttons','Folded'),image('wenvue-team-open-dark-v6','Expanded team member list and controls','Expanded')] },
        { id:'wenvue-terminal-placement',title:'A flexible terminal workspace',source:'Product screenshot',description:'Place the terminal below or beside the conversation, resize it and retain the same session and output.',layout:'comparison',images:[image('wenvue-terminal-placement-dark-v6','Terminal position chooser on the top-right control','Choose placement'),image('wenvue-terminal-right-dark-v6','Resizable right-docked terminal beside the conversation','Right panel')] },
        { id:'wenvue-files-current',title:'Work with agents and project files',source:'Product screenshot',description:'A project file editor and agent workspace share the same app.',images:[image('wenvue-files-dark-v6','Agent workspace and editable sample project file')] },
        { id:'wenvue-create-current',title:'Create an agent',source:'Product screenshot',description:'Current agent setup dialog and permissions.',images:[image('wenvue-create-dark-v6','Current Wenvue new-agent setup dialog')] },
        { id:'wenvue-appearance-current',title:'Appearance settings',source:'Product screenshot',description:'Theme, material, accent and Reading / Full width controls.',images:[image('wenvue-appearance-dark-v6','Current Wenvue appearance settings')] },
        { id:'wenvue-theme-pair',title:'The same workspace in two themes',source:'Product screenshot',description:'Same current renderer, sample agents and grid layout in both modes.',layout:'comparison',images:[image('wenvue-grid-dark-v6','Current Wenvue grid in deep black','Dark mode'),image('wenvue-grid-light-v6','Current Wenvue grid in light mode','Light mode')] },
      ]),
      decisions('Visual hierarchy, progressive disclosure and deliberate human control.', [
        {id:'wenvue-full-flow',title:'35 screen states · complete journeys',source:'Figma · native workspace',description:'Seven organized product journeys in the current editable Figma file.',layout:'canvas',images:[image('wenvue-flow-v6','Full native Figma page with all 35 wenvue journey states across seven flows')]},
        { id:'wenvue-reading-study',title:'Reading, attention and flexible workspace',source:'Figma · native flow study',description:'Seven editable states extend the interaction study: table scrolling, exact prompt navigation, queued permissions, folded and expanded teams, and terminal placement.',layout:'canvas',images:[image('wenvue-reading-lane-v6','Seven editable current-source workspace interaction states')] },
        { id: 'wenvue-direction', title: 'Visual exploration: filled vs outline controls', source: 'Figma · comparison study', description: 'Outline controls keep attention on agent status instead of buttons.', layout: 'comparison', images: [image('wenvue-exploration', 'Warm alternative Figma study with prominent filled orange primary controls', 'Alternative direction'), image('wenvue-current-native-v6', 'Current-source native Figma workspace with restrained lime-green control outlines', 'Current direction')] },
        { id: 'wenvue-create', title: 'Agent creation flow', source: 'Figma · flow study', description: 'Setup, project and account, permission modes, and a return to the workspace.', layout: 'canvas', images: [image('wenvue-create-lane-hd-v6', 'Native Figma canvas of four agent-creation stages'), image('wenvue-new-agent-v6', 'Detailed current-source new-agent modal with permission choices', 'Detailed state')] },
        { id: 'wenvue-approval', title: 'Conversation and human approval flow', source: 'Figma · flow study', description: 'From first message and active work to an explicit human decision.', layout: 'canvas', images: [image('wenvue-approval-lane-hd-v6', 'Native Figma canvas of conversation and approval states')] },
      ]),
      system('Matched current Neon Edge component study.', [
        nativeBoard('wenvue-system','Buttons, navigation, conversation and workspace patterns','wenvue-dark-v6','dark','Matched dark-mode native variants and new reading, approval, team and terminal components.'),
        nativeBoard('wenvue-system-light','Buttons, navigation, conversation and workspace patterns','wenvue-light-v6','light','The same native components and interaction states in the light appearance.'),
        nativeBoard('wenvue-system-overview','Both component boards on one Figma canvas','wenvue-theme-comparison-v6','overview','Matched dark and light component specimens in the native workspace.'),
      ]),
    ],
  },
  '8020-roof': {
    scope: 'From a property to a release',
    heroSummary: 'We turned a manual roofing-list operation into a self-serve platform. I designed property intelligence, geographic targeting and marketing-cycle release as one cohesive experience, from finding an opportunity to understanding what was delivered. The Figma work shows the visual hierarchy, complete flows and shared controls behind those decisions.',
    stats: [{ value: '300', label: 'Documented screen states' }, { value: '40', label: 'Source routes' }, { value: '7', label: 'Buy Box steps' }],
    insight: 'Current design documentation in Figma.',

    decisions: [
      { title: 'Group related property facts', description: 'Reduce fragmented cards and make related facts, location and the action plan readable together.', cardId: 'roof-grouping' },
      { title: 'Separate qualification from ranking', description: 'Keep the map and matching count in view while users set criteria, weights and ZIP ratings.', cardId: 'roof-buybox' },
      { title: 'Design the fulfillment lifecycle', description: 'Connect targeting to channel quantities, distribution, actual output, and an accountable review.', cardId: 'roof-release' },
    ],
    groups: [
      product('Current screens · sample property records.', [
        { id: 'roof-product', title: 'Explore property opportunities', source: 'Figma · current-source screen', description: 'One targeting model connects maps, tables, filtering and sorting.', images: [image('roof-properties', 'Current Roofing property opportunity map with result card')] },
        { id: 'roof-dashboard', title: 'Property intelligence dashboard', source: 'Figma · current-source reconstruction', description: 'Overview of the property dataset and marketing workflow.', images: [image('roof-dashboard-v4','Native synthetic property intelligence dashboard')] },
        { id: 'roof-property', title: 'Property details and action plan', source: 'Figma · reconstructed screen', description: 'Related facts, property location and evidence share one summary.', images: [image('roof-detail', 'Current source-derived property detail with real vector map and grouped data')] },
        { id: 'roof-buybox-list', title: 'Saved targeting strategies', source: 'Figma · current-source reconstruction', description: 'Manage configured buyboxes.', images: [image('roof-buybox-list-v4','Native Figma Buybox list with synthetic targeting strategies')] },
        { id: 'roof-release-list', title: 'Marketing release history', source: 'Figma · current-source reconstruction', description: 'Fulfillment cycles and delivery history.', images: [image('roof-release-list-v4','Native Figma fulfillment list with synthetic release records')] },
        {id:'roof-theme-pair',title:'Property workspace · both themes',source:'Figma · current-source study',description:'Identical property layouts in Roofing dark and light modes.',layout:'comparison',images:[image('roofing-properties-dark-v5','Current-source Roofing property workspace in dark mode','Dark mode'),image('roofing-properties-light-v5','Current-source Roofing property workspace in light mode','Light mode')]},
      ]),
      decisions('The full decision journeys, not just their final screens.', [
        { id: 'roof-grouping', title: 'Reduce visual fragmentation', source: 'Figma · historical decision reconstructed', description: 'Original manual layout decision, reconstructed as a comparison of fragmented versus grouped facts.', images: [image('roof-decision', 'Native Figma comparison of separate metric cards and a consolidated property summary')] },
        { id: 'roof-buybox', title: 'Buybox creation · seven steps', source: 'Figma · reconstructed flow', description: 'County selection, weights, property types, ZIPs, owner, ranges and review. The map persists.', layout: 'canvas', images: [image('roof-buybox-lane-hd', 'Actual Figma canvas of all seven Buybox creation steps'), image('roof-weights', 'Detailed Buybox weight configuration and density map', 'Step 2 · Weight controls')] },
        { id: 'roof-zip', title: 'ZIP-code comparison', source: 'Figma · current-source decision', description: 'Compare inclusion, coverage, counts and independent ZIP-code ratings.', images: [image('roof-zip', 'Current expanded ZIP-code table with checkbox selection, metrics and star ratings')] },
        { id: 'roof-release', title: 'Fulfillment release flow', source: 'Figma · reconstructed flow', description: 'Select Buyboxes, configure channel quantities, validate allocation and review the release.', layout: 'canvas', images: [image('roof-release-lane-hd', 'Figma workspace of the eight core fulfillment wizard states'), image('roof-strict', 'Detailed strict distribution form with shared radio controls, allocation fields and cycle receipt', 'Distribution · Strict by property type')] },
        { id: 'roof-accountability', title: 'Delivery results and audit trail', source: 'Figma · reconstructed lifecycle', description: 'Completed cycles show configuration, delivered counts and property-level decisions.', layout: 'comparison', images: [image('roof-completed', 'Completed fulfillment record with frozen inputs, results and pipeline', 'Result'), image('roof-why', 'Native source-derived drawer explaining a property delivery decision', 'Why this property')] },
      ]),
      system('Roofing brand controls and complete targeting/fulfillment maps.', [
        nativeBoard('roof-components','Property indicators, selection and Buybox controls','roofing-dark-v5','dark','Current shared Phoenix components in Roofing dark brand mode.'),
        nativeBoard('roof-components-light','Property indicators, selection and Buybox controls','roofing-light-v5','light','The same native controls in Roofing light brand mode.'),
        nativeBoard('roof-component-overview','Matched Roofing component boards','roofing-theme-comparison-v5','overview','Dark and light native component studies side by side.'),
        {id:'roof-scope',chapter:'overview',title:'126 Buybox and fulfillment states',source:'Figma · native journey maps',description:'47 targeting states and 79 release states, including permissions, errors and review.',layout:'comparison',images:[image('roof-buybox-canvas-hd','Current full Buybox Figma page zoomed out','47 Buybox states'),image('roof-release-canvas-hd','Current full fulfillment Figma page zoomed out','79 fulfillment states')]},
      ]),
    ],
  },
  phoenix: {
    scope: 'One system, every brand and state',
    heroSummary: 'Four brands had inherited copied components and drifting interfaces. Phoenix brings them into one design and code system through shared semantic roles, variants and theme modes. I wanted every visual decision, from a focus indicator to a complete product surface, to be understandable and reusable.',
    stats: [{ value: '79', label: 'Components' }, { value: '260+', label: 'Documented variants' }],
    insight: 'Current Figma component inventory.',

    decisions: [
      { title: 'One component, multiple brand identities', description: 'Change semantic variable modes rather than copying button, input or navigation components.', cardId: 'phoenix-modes' },
      { title: 'Specify the state, not only the happy path', description: 'Document the variants and preserve focus rings, disabled controls and the pending loader.', cardId: 'phoenix-states' },
      { title: 'Bind component decisions to a source contract', description: 'Color, size, spacing, elevation and typography have explicit reusable roles.', cardId: 'phoenix-tokens' },
    ],
    groups: [
      product('Shared design system applied to current product screens.', [
        {id:'phoenix-applied',title:'Shared components in use',source:'Figma · current-source study',description:'Roofing column configuration assembled from shared Phoenix form controls.',images:[image('roof-controls','Current native Roofing column settings using canonical Phoenix form controls')]},
        {id:'phoenix-applied-dashboard',title:'Application dashboard',source:'Figma · current-source study',description:'The shared system in a current product surface.',images:[image('roof-dashboard-v4','Current-source native Roofing dashboard assembled with shared design patterns')]},
        {id:'phoenix-canon',title:'Four brands, one foundation',source:'Figma · current foundation',description:'Shared semantic roles across four brands.',images:[image('phoenix-foundations','Four current brand and light/dark foundation specimens with shared color roles')]},
        {id:'phoenix-product-themes',title:'Shared components in both themes',source:'Figma · current-source study',description:'One applied product screen, with the same component structure in dark and light.',layout:'comparison',images:[image('roofing-properties-dark-v5','Shared Phoenix pattern applied to Roofing dark mode','Dark mode'),image('roofing-properties-light-v5','Shared Phoenix pattern applied to Roofing light mode','Light mode')]},
      ]),
      decisions('Design decisions made at the level of the components.', [
        { id: 'phoenix-modes', title: 'Change the mode, keep the component', source: 'Figma · current usage specimens', description: 'Four brands × two themes, using the same component structure.', layout: 'portrait', images: [image('phoenix-modes', 'Four brand by two theme native component specimens at 360px')] },
        { id: 'phoenix-precision', title: 'Focus ring and loader refinement', source: 'Figma · precision study', description: 'Visible focus on all four sides; a consistent 16px loading indicator.', images: [image('phoenix-precision', 'Magnified focus ring and continuous pending loader in the native component study')] },
      ]),
      system('Seven current native component chapters across dark and light modes.', [
        nativeBoard('phoenix-states','Actions','phoenix-actions-dark-v5','dark','Current source-backed actions components and variants.'),
        nativeBoard('phoenix-dark-chapter-2','Forms & input','phoenix-forms','dark','Current source-backed forms & input components and variants.'),
        nativeBoard('phoenix-dark-chapter-3','Data display','phoenix-dark-v5','dark','Current source-backed data display components and variants.'),
        nativeBoard('phoenix-dark-chapter-4','Overlays','phoenix-overlays-dark-v5','dark','Current source-backed overlays components and variants.'),
        nativeBoard('phoenix-dark-chapter-5','Feedback','phoenix-feedback-dark-v5','dark','Current source-backed feedback components and variants.'),
        nativeBoard('phoenix-dark-chapter-6','Navigation','phoenix-navigation-v4','dark','Current source-backed navigation components and variants.'),
        nativeBoard('phoenix-dark-chapter-7','Page structure','phoenix-structure-dark-v5','dark','Current source-backed page structure components and variants.'),
        nativeBoard('phoenix-light-chapter-1','Actions','phoenix-actions-light-v5','light','Current source-backed actions components and variants.'),
        nativeBoard('phoenix-light-chapter-2','Forms & input','phoenix-forms-light-v5','light','Current source-backed forms & input components and variants.'),
        nativeBoard('phoenix-light-chapter-3','Data display','phoenix-light-v5','light','Current source-backed data display components and variants.'),
        nativeBoard('phoenix-light-chapter-4','Overlays','phoenix-overlays-light-v5','light','Current source-backed overlays components and variants.'),
        nativeBoard('phoenix-light-chapter-5','Feedback','phoenix-feedback-light-v5','light','Current source-backed feedback components and variants.'),
        nativeBoard('phoenix-light-chapter-6','Navigation','phoenix-navigation-light-v5','light','Current source-backed navigation components and variants.'),
        nativeBoard('phoenix-light-chapter-7','Page structure','phoenix-structure-light-v5','light','Current source-backed page structure components and variants.'),
        nativeBoard('phoenix-workspace-actions','Actions · native component workspace','phoenix-actions-overview-v5','overview','The light and dark specimen boards beside their editable components.'),
        nativeBoard('phoenix-workspace-data','Data display · native component workspace','phoenix-data-overview-v5','overview','The entire native chapter, including organized component variants.'),
        nativeBoard('phoenix-tokens','129 token definitions','phoenix-tokens','overview','72 color roles across eight modes, plus dimension and elevation definitions.'),
      ]),
    ],
  },
  ask: {
    scope: 'Trust through visual hierarchy',
    heroSummary: 'I designed Ask to make a single question useful across tasks, documentation and ownership records without inventing certainty. Source attribution, highlighted evidence and explicit uncertainty guide the visual hierarchy, while consistent panels and responsive reading keep the result easy to inspect.',
    stats: [{ value: '27', label: 'Documented screen states' }, { value: '3', label: 'Source types' }, { value: '2', label: 'Theme modes' }],
    cover: deviceCover('ask', 'Landscape graphite tablet on a stone plinth displaying the real Ask three-source answer'),
    insight: 'Current design documentation in Figma.',

    decisions: [
      { title: 'Make uncertainty visible first', description: 'Give closest-match and no-match verdicts their own surface so they cannot be mistaken for confirmed answers.', cardId: 'ask-uncertainty' },
      { title: 'Separate the evidence sources', description: 'Design for one, two or three answers without combining evidence into an unsupported claim.', cardId: 'ask-sources' },
      { title: 'Design for themes and screen sizes', description: 'Reconcile glass, shadows and responsive layout so information remains readable.', cardId: 'ask-glass' },
    ],
    groups: [
      product('Current deployed interface · sample records.', [
        {id:'ask-runtime-search',title:'Ask a question',source:'Product screenshot',description:'Current deployed renderer with sample questions.',images:[captured('ask','search','Current Ask search entry with sample questions')]},
        {id:'ask-runtime-answer',title:'Evidence from three sources',source:'Product screenshot',description:'Current deployed renderer with synthetic Confluence, task and ownership answers.',images:[captured('ask','source','Current Ask three-source answer with sample records')]},
        {id:'ask-runtime-work',title:'Structured task results',source:'Product screenshot',description:'Current deployed renderer, synthetic structured task states.',images:[captured('ask','work','Current Ask task results with sample statuses')]},
        {id:'ask-runtime-ownership',title:'Ownership and responsibility',source:'Product screenshot',description:'Current deployed renderer, sample operating-model answer.',images:[captured('ask','ownership','Current Ask sample ownership result')]},
        {id:'ask-theme-pair',title:'The same three-source answer in both themes',source:'Figma · current-source study',description:'Matched source-card hierarchy in dark and light.',layout:'comparison',images:[image('ask-dark','Current-source native three-source answer, dark mode','Dark mode'),image('ask-light','Current-source native three-source answer, light mode','Light mode')]},
      ]),
      decisions('Evidence and uncertainty states.', [
        {id:'ask-full-flow',title:'27 screen states · complete journeys',source:'Figma · native workspace',description:'Six organized search, evidence, freshness, account and responsive journeys.',layout:'canvas',images:[image('ask-flow-v5','Full native Figma page with 27 Ask journey states')]},
        { id: 'ask-uncertainty', title: 'Closest match versus no match', source: 'Figma · current comparison study', description: 'Move uncertainty before the title so a weak match cannot read as a confirmed answer.', images: [image('ask-decision', 'Three-way native comparison of buried caveat, prominent closest match and no match')] },
        { id: 'ask-sources', title: 'Source-count and answer states', source: 'Figma · reconstructed flow', description: 'Documented states for one, two, three, closest and no matching sources.', layout: 'canvas', images: [image('ask-source-lane-hd', 'Actual native Figma journey lane showing one, two, three, closest and no matching sources')] },
        {id:'ask-responsive',title:'Responsive reading',source:'Figma · current-source study',description:'Matched evidence cards on compact and mobile layouts.',layout:'comparison',images:[image('ask-mobile','Current-source Ask responsive mobile specimen','Mobile'),image('ask-tablet','Current-source Ask compact reading specimen','Narrow desktop')]},
      ]),
      system('Matched search, answer panels, verdicts and task controls.', [
        nativeBoard('ask-glass','Search, source panels and evidence verdicts','ask-dark-v5','dark','Matched dark native components with current answer-card materials.'),
        nativeBoard('ask-system-light','Search, source panels and evidence verdicts','ask-light-v5','light','The same current native components in the light theme.'),
        nativeBoard('ask-system-overview','Matched Ask component boards','ask-theme-comparison-v5','overview','Dark and light native search and answer component systems on the same Figma canvas.'),
      ]),
    ],
  },
};

/** The approved current gallery, with private source metadata excluded. */
export const getPortfolioProposal = (id: string): PortfolioProposal | undefined => APPROVED_PORTFOLIO ? proposals[id] : undefined;
export const getPortfolioCover = (project: Project): ProjectImage | undefined => getPortfolioProposal(project.id)?.cover ?? project.coverImage ?? project.images[0];
