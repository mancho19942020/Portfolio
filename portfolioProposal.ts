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
    cover: deviceCover('wenvue', 'Graphite notebook on a charcoal plinth displaying wenvue’s independent Map mode'),
    stats: [{ value: '65', label: 'Documented screen states' }, { value: '66', label: 'Desktop button states' }, { value: '16', label: 'Appearance combinations' }],
    insight: 'Current code-first design documentation and interaction states in Figma.',

    decisions: [
      { title: 'Compare filled and outline controls', description: 'Compare a warm, filled-control exploration with the current restrained edge treatment and semantic status colors.', cardId: 'wenvue-direction' },
      { title: 'Design the approval flow', description: 'Design the entire path from work in progress to a permission request and review.', cardId: 'wenvue-approval' },
      { title: 'Reduce the cognitive load of long conversations', description: 'Center the reading lane and make wide tables, earlier prompts, team details and pending decisions accessible without losing context.', cardId: 'wenvue-reading-study' },
      { title: 'Guide connections without cognitive overload', description: 'A searchable directory and service-specific setup separate authentication from workspace access and external approval.', cardId: 'wenvue-connections-study' },
      { title: 'Define reusable control states', description: 'Define state, intent, theme and accent as reusable component properties, not screen-specific styling.', cardId: 'wenvue-system' },
    ],
    groups: [
      product('Verified application and release-candidate captures · synthetic examples.', [
        { id:'wenvue-map',title:'A dedicated Map mode',source:'Product screenshot',description:'See team structure and connections without adding a workspace tab. Exit Map mode to return to the previous conversation or grid.',layout:'comparison',images:[image('wenvue-map-mode-dark-v8','Independent Map mode and Exit map mode control','Dark'),image('wenvue-map-mode-light-v8','Independent Map mode in the light appearance','Light')] },
        { id:'wenvue-current',title:'Four agent states in one workspace',source:'Product screenshot',description:'Verified signed release candidate with Manrope and working, review, approval and idle states.',images:[image('wenvue-grid-dark-v7','Current wenvue grid, dark mode, four sample agents')] },
        { id:'wenvue-result-current',title:'Review the delivered work',source:'Product screenshot',description:'Result and verification details in a focused conversation.',images:[image('wenvue-result-dark-v7','Current focused wenvue conversation with expanded result details and checks')] },
        { id:'wenvue-approval-current',title:'Human approvals',source:'Product screenshot',description:'The current permission request in its conversation context.',images:[image('wenvue-approval-dark-v7','Current wenvue permission request in a focused conversation')] },
        { id:'wenvue-reading',title:'A calmer reading experience',source:'Product screenshot',description:'A centered reading lane keeps long replies easy to scan. Wide tables scroll inside the message instead of squeezing each column; prompt history jumps to the exact earlier message.',layout:'comparison',images:[image('wenvue-wide-table-dark-v7','Wide Markdown table scrolling within the centered reading lane','Scrollable table'),image('wenvue-prompt-history-dark-v7','Full-width single-line user prompt history after navigating to the original message','Prompt history')] },
        { id:'wenvue-approval-queue',title:'Review several pending approvals',source:'Product screenshot',description:'Offscreen approval requests appear without leaving the conversation. Long details scroll separately so decision controls stay visible.',layout:'comparison',images:[image('wenvue-permission-queue-dark-v7','Multiple pending approval requests with independent decision controls','Request queue'),image('wenvue-long-approval-v8','Long request details with fixed visible decision controls','Long request')] },
        { id:'wenvue-team-disclosure',title:'Team controls without the clutter',source:'Product screenshot',description:'Team details stay folded until needed; visible icon actions and member status remain accessible.',layout:'comparison',images:[image('wenvue-team-folded-dark-v7','Collapsed team summary with explicit action buttons','Folded'),image('wenvue-team-open-dark-v7','Expanded team member list and controls','Expanded')] },
        { id:'wenvue-terminal-placement',title:'A flexible terminal workspace',source:'Product screenshot',description:'Place the terminal below or beside the conversation, resize it and retain the same session and output.',layout:'comparison',images:[image('wenvue-terminal-placement-dark-v7','Terminal position chooser on the top-right control','Choose placement'),image('wenvue-terminal-right-dark-v7','Resizable right-docked terminal beside the conversation','Right panel')] },
        { id:'wenvue-files-current',title:'Work with agents and project files',source:'Product screenshot',description:'A project file editor and agent workspace share the same app.',images:[image('wenvue-files-dark-v7','Agent workspace and editable sample project file')] },
        { id:'wenvue-create-current',title:'Create an agent',source:'Product screenshot',description:'Current agent setup dialog and permissions.',images:[image('wenvue-create-dark-v7','Current wenvue new-agent setup dialog')] },
        { id:'wenvue-appearance-current',title:'Make the workspace yours',source:'Product screenshot',description:'Preview twelve interface-font choices while retaining Manrope as the default, alongside independent themes, accents, translucency and reading layout.',layout:'comparison',images:[image('wenvue-font-dark-v8','Current appearance settings and interface font preview','Dark'),image('wenvue-font-light-v8','Current appearance settings in light mode','Light')] },
        { id:'wenvue-profile',title:'A personal profile, kept local',source:'Product screenshot',description:'Manage your name, username, optional email and avatar; recorded token, agent and connection activity stay on the Mac.',layout:'comparison',images:[image('wenvue-profile-dark-v8','Local personal profile and avatar choices with sample data','Dark'),image('wenvue-profile-light-v8','Local personal profile in light mode','Light')] },
        { id:'wenvue-profile-activity',title:'Activity calendar · six-month sample',source:'Product screenshot',description:'A local daily calendar shows six months of tokens, active days, peak usage and streaks. These real app captures use a simulated long-term history, not personal analytics. The live app uses only recorded activity.',layout:'comparison',images:[image('wenvue-profile-activity-dark-v8','Simulated six-month token activity calendar in the actual app, with current and longest streaks','Dark · sample'),image('wenvue-profile-activity-light-v8','The six-month activity calendar and measured sample metrics in the light appearance','Light · sample')] },
        { id:'wenvue-notifications',title:'Know what needs attention',source:'Product screenshot',description:'Grouped notifications, clear actions, quiet mode and release notes make important changes easier to scan.',layout:'comparison',images:[image('wenvue-notices-dark-v8','Grouped warnings and quiet mode actions','Notifications'),image('wenvue-whats-new-dark-v8','Separated illustrative release notes with visible update actions, detail crop','What’s new')] },
        { id:'wenvue-night-report',title:'Understand overnight progress by outcome',source:'Product screenshot',description:'Night reports group recorded activity, completed turns, waiting agents and errors by night. Details stay collapsed until needed.',layout:'comparison',images:[image('wenvue-night-report-dark-v8','Collapsed night report with measured turn outcomes, detail crop','Dark'),image('wenvue-night-report-light-v8','Collapsed night report in light mode, detail crop','Light')] },
        { id:'wenvue-mixed-team',title:'Delegate across AI accounts',source:'Product screenshot',description:'A manager requests a specific account explicitly, then may request internet separately for a new compatible Codex teammate. Existing permission and workspace restrictions stay in place.',layout:'comparison',images:[image('wenvue-cross-account-v8','Explicit cross-account team approval','Account approval'),image('wenvue-team-internet-v8','Separate per-teammate internet approval','Internet approval'),image('wenvue-mixed-account-team-dark-v7','Mixed-account team member with provider, account and model','Team identity')] },
        { id:'wenvue-connections',title:'Connect work and personal tools',source:'Product screenshot',description:'One searchable directory, guided setup by provider and workspace-specific access. The connection itself is not proof of live provider authorization.',layout:'comparison',images:[image('wenvue-connections-dark-v7','Global connections directory in dark mode','Dark'),image('wenvue-connections-light-v7','Global connections directory in light mode','Light')] },
        { id:'wenvue-guided-setup',title:'Guide the person through setup',source:'Product screenshot',description:'Different services have different requirements; clear instructions cover browser sign-in, Asana setup, Figma’s native AI integration and custom endpoints.',images:[image('wenvue-notion-signin-dark-v7','Guided Notion browser sign-in'),image('wenvue-asana-setup-dark-v7','Guided Asana developer setup'),image('wenvue-figma-native-dark-v7','Native Claude or Codex Figma integration guide'),image('wenvue-custom-connection-dark-v7','Three-step custom connection wizard'),image('wenvue-workspace-access-dark-v7','Workspace access controls for a sample connection')] },
        { id:'wenvue-phone-current',title:'Supervise from your phone',source:'Product screenshot',description:'Accurate shared agent names, status groups, and manager/member tags.',layout:'comparison',images:[image('wenvue-phone-sessions-dark-v7','Phone sessions with manager and member tags','Dark'),image('wenvue-phone-sessions-light-v7','Phone sessions with manager and member tags','Light')] },
        { id:'wenvue-phone-reconnect',title:'Recover a phone connection without closing the app',source:'Product screenshot',description:'A generic loading skeleton, bounded automatic retries and Try again replace an indefinite waiting screen. A verified pairing restores the conversation and unsent draft.',layout:'comparison',images:[image('wenvue-phone-reconnect-dark-v8','Mobile reconnect screen with neutral placeholder rows and a retry button','Dark'),image('wenvue-phone-reconnect-light-v8','Same phone reconnect state in light mode','Light')] },
        { id:'wenvue-phone-conversation',title:'Follow the conversation',source:'Product screenshot',description:'Activity and agent messages are visible by default, with reversible filters.',layout:'comparison',images:[image('wenvue-phone-conversation-dark-v7','Phone conversation and work activity','Conversation'),image('wenvue-phone-filters-dark-v7','Both conversation filters enabled','Filters')] },
        { id:'wenvue-phone-review',title:'Know which agent needs attention',source:'Product screenshot',description:'Named approvals and health rows retain actual shared agent identity.',layout:'comparison',images:[image('wenvue-phone-review-dark-v7','Named approval and team membership','Approval'),image('wenvue-phone-health-dark-v7','Health and accounts with actual agent names','Health & accounts')] },
        { id:'wenvue-phone-create',title:'Create on the phone, control the scope',source:'Product screenshot',description:'Choose the shared folder, account, model, effort and permission mode independently. Internet is on by default in compatible Auto mode.',layout:'comparison',images:[image('wenvue-phone-create-dark-v7','Independent phone agent creation fields','Project & account'),image('wenvue-phone-create-options-dark-v7','Reasoning effort, permission mode and internet switch','Permissions'),image('wenvue-phone-create-light-v7','Independent creation in light mode','Light · project & account'),image('wenvue-phone-create-options-light-v7','Permissions and internet switch in light mode','Light · permissions')] },
        { id:'wenvue-onboarding',title:'Learn the workspace safely',source:'Product screenshot',description:'Guided welcome and an interactive demo explain connections and the phone using sample data, without linking the viewer’s accounts.',images:[image('wenvue-welcome-dark-v7','Welcome and guided setup'),image('wenvue-demo-connections-dark-v7','Interactive demo on global connections'),image('wenvue-demo-phone-dark-v7','Interactive demo on phone companion')] },
        { id:'wenvue-theme-pair',title:'The same workspace in two themes',source:'Product screenshot',description:'Same current renderer, sample agents and grid layout in both modes.',layout:'comparison',images:[image('wenvue-grid-dark-v7','Current wenvue grid in dark mode','Dark mode'),image('wenvue-grid-light-v7','Current wenvue grid in light mode','Light mode')] },
      ]),
      decisions('Visual hierarchy, progressive disclosure and deliberate human control.', [
        {id:'wenvue-full-flow',title:'65 screen states · complete journeys',source:'Figma · native workspace',description:'Eleven organized product journeys document the current code-first product, including eleven recent experience states.',layout:'canvas',images:[image('wenvue-flow-v8','Complete native Figma page with 65 editable journey states across eleven flows')]},
        {id:'wenvue-experience-refinement',title:'11 new states · a calmer experience across devices',source:'Figma · native flow study',description:'Code-first reconstructions document the local profile, paired six-month activity calendars, font picker, night summary, notification and release-note cards, team internet authorization, and phone recovery.',layout:'canvas',images:[image('wenvue-experience-lane-v8','Eleven new editable native Figma states for December 10 experience refinements')]},
        { id:'wenvue-activity-study',title:'Designing for six months of activity · illustrative sample',source:'Figma · native state study',description:'Editable light and dark profile states use the same illustrative long-term history as the product captures. Daily intensity, current and longest streaks, active days, peak usage and token totals explain the pattern without inventing user activity.',layout:'comparison',images:[image('wenvue-activity-native-dark-v9','Editable dark-mode Figma study of a six-month illustrative activity calendar','Dark'),image('wenvue-activity-native-light-v9','Editable light-mode Figma study of the same illustrative calendar','Light')] },
        { id:'wenvue-connections-study',title:'Guided connections and workspace access',source:'Figma · native flow study',description:'Six editable states document service discovery, native integration, browser sign-in, guided setup, scope and custom connections.',layout:'canvas',images:[image('wenvue-connections-lane-v7','Six native editable connection journey states')] },
        { id:'wenvue-team-onboarding-study',title:'Mixed-account teams and first run',source:'Figma · native flow study',description:'Account approval, explicit team identity, welcome and sample-data connection and phone demos.',layout:'canvas',images:[image('wenvue-team-onboarding-lane-v7','Five native editable team and onboarding states')] },
        { id:'wenvue-phone-study',title:'Phone companion · independent supervision',source:'Figma · native flow study',description:'Eight editable phone states show status groups, team identity, conversation visibility, named review, health and separate agent creation choices in both modes.',layout:'canvas',images:[image('wenvue-phone-lane-v7','Eight native editable phone companion states')] },
        { id:'wenvue-reading-study',title:'Reading, attention and flexible workspace',source:'Figma · native flow study',description:'Seven editable states extend the interaction study: table scrolling, exact prompt navigation, queued permissions, folded and expanded teams, and terminal placement.',layout:'canvas',images:[image('wenvue-reading-lane-v7','Seven editable current-source workspace interaction states')] },
        { id: 'wenvue-direction', title: 'Visual exploration: filled vs outline controls', source: 'Figma · comparison study', description: 'Outline controls keep attention on agent status instead of buttons.', layout: 'comparison', images: [image('wenvue-exploration', 'Warm alternative Figma study with prominent filled orange primary controls', 'Alternative direction'), image('wenvue-current-native-v8', 'Updated native Figma workspace with restrained control outlines and the current single-line field', 'Current direction')] },
        { id: 'wenvue-create', title: 'Agent creation flow', source: 'Figma · flow study', description: 'Setup, project and account, permission modes, and a return to the workspace.', layout: 'canvas', images: [image('wenvue-create-lane-hd-v7', 'Native Figma canvas of four agent-creation stages'), image('wenvue-new-agent-v7', 'Detailed current-source new-agent modal with permission choices', 'Detailed state')] },
        { id: 'wenvue-approval', title: 'Conversation and human approval flow', source: 'Figma · flow study', description: 'From first message and active work to an explicit human decision.', layout: 'canvas', images: [image('wenvue-approval-lane-hd-v7', 'Native Figma canvas of conversation and approval states')] },
      ]),
      system('Semantic control studies and the latest input refinement.', [
        nativeBoard('wenvue-system','Buttons, navigation, conversation and workspace patterns','wenvue-dark-v7','dark','December 9 dark-mode native variants, reading, approval, team, terminal and contrast-correct switches.'),
        nativeBoard('wenvue-system-light','Buttons, navigation, conversation and workspace patterns','wenvue-light-v7','light','December 9 companion board in the light appearance.'),
        nativeBoard('wenvue-system-overview','Both component boards on one Figma canvas','wenvue-theme-comparison-v7','overview','Matched dark and light component specimens from the December 9 native study.'),
        nativeBoard('wenvue-phone-system','Phone companion · matched mobile controls','wenvue-phone-system-v7','overview','Independent mobile palette, Manrope, team tags, state groups, input controls, filter disclosure and switch states from the December 9 study.'),
        nativeBoard('wenvue-input-component','A single-line field shared across both themes','wenvue-input-specimens-v8','overview','Linked editable Figma input specimens with matched 15px placeholder and entered text, 20px line height and pill material.'),
        {id:'wenvue-input-refinement',title:'Balanced single-line desktop inputs',source:'Product screenshot',description:'Mobile-inspired pill fields use matched 15px placeholder and typed text, centered vertically with consistent padding.',layout:'comparison',images:[image('wenvue-filter-dark-v8','Updated center-aligned filter field and adjacent controls in dark mode','Dark'),image('wenvue-filter-light-v8','Updated center-aligned filter field and adjacent controls in light mode','Light')]},
        {id:'wenvue-live-components',title:'The same controls in the running app',source:'Product screenshot',description:'Real code-based component catalog with matching Manrope type and readable switch states.',layout:'comparison',images:[image('wenvue-catalog-dark-v7','Actual design-system catalog with dark switch and controls','Dark'),image('wenvue-catalog-light-v7','Actual design-system catalog in light mode','Light')]},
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
