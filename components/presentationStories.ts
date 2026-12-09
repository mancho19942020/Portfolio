export type PresentationDecision = {
  title: string;
  detail: string;
  tradeoff?: string;
};

export type PresentationStory = {
  coverLines?: string[];
  stakes: string;
  successDefinition: string;
  intendedMetrics: string[];
  evidence: string[];
  insight: string;
  process: Array<{ title: string; detail: string }>;
  decisions: PresentationDecision[];
  observed: string[];
  stillToValidate: string[];
};

export const PRESENTATION_STORIES: Record<string, PresentationStory> = {
  wenvue: {
    coverLines: ['A workspace for', 'AI agent teams.'],
    stakes: 'Running multiple agents sped up delivery but created a new job: constantly checking tabs, answering prompts and reviewing results.',
    successDefinition: 'Let a person direct many agents, stay in control of decisions and review proof of work without reading every log.',
    intendedMetrics: ['Less time spent switching contexts', 'Fewer missed or delayed decisions', 'Confidence in reviewed deliverables'],
    evidence: ['My daily workflow involved several parallel coding agents.', 'Agents needed to continue executing when views changed.', 'A working desktop application let me test real interaction states rather than static mockups.'],
    insight: 'The scarce resource is human attention, not the number of agents. Give reading room and make supervision controls discoverable without clutter.',
    process: [
      { title: 'Frame the problem', detail: 'Identify repeated supervision tasks in my own workflow.' },
      { title: 'Design in code', detail: 'Direct AI collaborators to build and refine actual interactions.' },
      { title: 'Unify foundations', detail: 'Define tokens, components, states and automated design-system checks.' },
      { title: 'Dogfood and verify', detail: 'Use the app and review visual evidence and scripted end-to-end scenarios.' },
    ],
    decisions: [
      { title: 'Execution independent of view', detail: 'Tabs, grid, map and resizable terminal placement support different ways of supervising the same running agents.' },
      { title: 'Delegation with human authority', detail: 'Folded manager-led teams can work across accounts with explicit authorization; independent approvals keep consequential decisions with the person.' },
      { title: 'Proof, not logs', detail: 'Plans and result cards communicate milestones, screenshots and checks in plain language.' },
      { title: 'The system is code', detail: 'Manrope, semantic tokens and shared components govern both themes, including centered reading, table overflow and exact prompt history.' },
    ],
    observed: ['Installable macOS app with Claude Code and Codex', 'Parallel views, map and manager-led teams', 'Floating approvals and evidence-based result cards', 'Guided connections with workspace scope and a paired phone companion', 'Coded design system and scripted quality checks'],
    stillToValidate: ['External user adoption and usability', 'Time saved in multi-agent supervision'],
  },
  ask: {
    coverLines: ['One question,', 'three sources of truth.'],
    stakes: 'Employees had to navigate several internal tools to find a task, an owner or a process.',
    successDefinition: 'Give a useful, source-linked answer that accurately communicates what the available data can support.',
    intendedMetrics: ['Answer correctness', 'Clarity of source and uncertainty', 'Time to find information'],
    evidence: ['The brief began as a four-hour demonstration.', 'Feedback identified answers that appeared relevant but did not resolve the question.', 'Incorrect answers became documented regression cases.'],
    insight: 'A trustworthy answer must communicate its evidence and limits, not merely sound confident.',
    process: [
      { title: 'Model the information', detail: 'Separate tasks, documentation and operating-model records.' },
      { title: 'Design the answer grammar', detail: 'Use names, counts, statuses and precise passages.' },
      { title: 'Make uncertainty visible', detail: 'Show the verdict before the source when a match is incomplete.' },
      { title: 'Evaluate behavior', detail: 'Turn failed questions into repeatable checks.' },
    ],
    decisions: [
      { title: 'Typed results over generated prose', detail: 'The interface shows the answer form that best matches the question.' },
      { title: 'Keep sources separate', detail: 'When more than one source is relevant, show each on its own panel.' },
      { title: 'Highlight the evidence', detail: 'Show the matching passage and explicitly distinguish missing and partial answers.' },
    ],
    observed: ['Company-only deployment', 'Three-source retrieval implemented', '599 documented regression cases at the October iteration', 'Working alternate path without model access'],
    stillToValidate: ['Adoption and measured time savings', 'Answer quality across a broader range of employee questions'],
  },
  phoenix: {
    stakes: 'New brands and internal products were growing on separate interfaces. Copying patterns made design and code drift just as AI-assisted development accelerated.',
    successDefinition: 'Give every product a shared UX language and tested code foundation while preserving each brand identity.',
    intendedMetrics: [
      'Reduce component drift and duplicate files',
      'Make new product and brand setup faster and more consistent',
      'Check adoption and accessibility in code',
    ],
    evidence: [
      'In meetings with clients and internal teams, design and frontend heard the same need. New brands had to launch quickly without losing consistency.',
      'A code inventory found repeated app-specific copies of components used across the products.',
      'Most brand differences could be handled through a small set of visual values instead of separate component libraries.',
    ],
    insight: 'A shared source of truth lets a design or code improvement reach every connected product.',
    process: [
      { title: 'Understand the need', detail: 'Meet with clients and teams to learn what each brand and product needed.' },
      { title: 'Map the products', detail: 'Find repeated components, visual rules, and local copies.' },
      { title: 'Define the shared core', detail: 'Keep common behavior, states, and accessibility rules in one place.' },
      { title: 'Build together in code', detail: 'Design and frontend shape the real components in a working catalog.' },
      { title: 'Measure adoption', detail: 'Track what products use, what remains duplicated, and what needs attention.' },
    ],
    decisions: [
      { title: 'One source for shared behavior', detail: 'The catalog and the products use the same component files.', tradeoff: 'Existing local copies had to be reviewed and retired over time.' },
      { title: 'A visual layer for each brand', detail: 'Brand identity changes through themes instead of separate component libraries.', tradeoff: 'Each brand stays expressive within a common product structure.' },
      { title: 'A working space for design and frontend', detail: 'The team designs, reviews, and tests the components in code.', tradeoff: 'Coded states and accessibility checks become part of the design process.' },
    ],
    observed: [
      '4 brands and 2 themes run from one foundation',
      'One shared language for design and code',
      'A live, testable component catalog',
      '64 duplicate component files retired',
    ],
    stillToValidate: [
      'Time saved when launching the next brand',
      'Adoption depth across every product team',
      'Long-term reduction in design and code drift',
    ],
  },
  '8020-roof': {
    coverLines: ['New vertical', 'New methodology', 'New technology'],
    stakes: '8020REI was launching a roofing business, but property selection and campaign delivery still depended on spreadsheets and manual work.',
    successDefinition: 'Turn that manual service into a self-service platform that could support more roofing clients without adding a new person for every account.',
    intendedMetrics: [
      'Retire the operating spreadsheet',
      'Bring roofing clients into a self-service workflow',
      'Keep every client account isolated and auditable',
    ],
    evidence: [
      'Industry research and interviews with prospective roofing clients exposed the limits of the manual workflow.',
      'Roofing clients received monthly property lists through manual Excel exports.',
      'One person assembled, scored, and divided each file by campaign channel.',
      'The company already had more than 100 million property records, but roofing clients did not have a product they could use directly.',
    ],
    insight: 'The product needed to turn roofing criteria into a repeatable marketing campaign instead of copying the spreadsheet into a screen.',
    process: [
      { title: 'Research the vertical', detail: 'Study roofing operations and interview prospective clients.' },
      { title: 'Find candidates', detail: 'Start from the property universe and narrow the market.' },
      { title: 'Define the Buy Box', detail: 'Translate an investor thesis into reusable rules.' },
      { title: 'Package the list', detail: 'Make the selected opportunity clear and reviewable.' },
      { title: 'Deliver the campaign', detail: 'Connect the list to direct mail and cold-call operations.' },
      { title: 'Learn from clients', detail: 'Test with clients and refine the monthly workflow.' },
    ],
    decisions: [
      { title: 'Pipeline over feature collection', detail: 'Every screen supports the same journey from criteria to outreach.', tradeoff: 'Lower-priority tools waited until the core path was dependable.' },
      { title: 'Reusable Buy Boxes', detail: 'Teams can save an investment model and apply it repeatedly.', tradeoff: 'The interface had to make complex rules understandable.' },
      { title: 'Tenant isolation from day one', detail: 'Each client sees its own data, settings, and campaign activity.', tradeoff: 'Foundational access work came before visible polish.' },
    ],
    observed: [
      'Self-serve property marketing launched for clients in six weeks',
      'A five-stage pipeline connects property selection and multi-channel fulfillment',
      'Platform remains live for internal and external users',
      'Source-data quality limited broader adoption; improvement work continues',
    ],
    stillToValidate: [
      'Source-data quality and sustainable client adoption',
      'Cycle-time improvement with repeated use',
      'Unit economics as campaign volume grows',
    ],
  },
  '8020-dm-campaign': {
    stakes: 'Real-estate teams could launch outreach, but fragmented configuration made campaign setup and performance hard to understand.',
    successDefinition: 'Create one campaign flow that shows users what will happen, what it will cost, and how the campaign is performing.',
    intendedMetrics: [
      'Increase active usage by 50%',
      'Earn positive customer satisfaction',
      'Make campaign performance visible',
    ],
    evidence: [
      'The workflow served two distinct trigger models, live seller signals and scheduled list delivery.',
      'Configuration choices were spread across the experience and difficult to review.',
      'Operational and provider constraints affected what the product could promise.',
    ],
    insight: 'A campaign builder is most useful when every choice is visible, reviewable, and connected to an expected business outcome.',
    process: [
      { title: 'Map the models', detail: 'Separate RapidResponse from SmartDrop without creating two products.' },
      { title: 'Order the decisions', detail: 'Sequence targeting, timing, creative, and delivery.' },
      { title: 'Make it auditable', detail: 'Give users a clear summary before launch.' },
      { title: 'Connect performance', detail: 'Show campaign status and results in the same operating view.' },
    ],
    decisions: [
      { title: 'One guided structure', detail: 'Both trigger models share the same sequence of decisions.', tradeoff: 'Model-specific choices appear only when they matter.' },
      { title: 'Review before launch', detail: 'A clear summary reduces uncertainty and catches configuration mistakes.', tradeoff: 'The flow adds a deliberate checkpoint before execution.' },
      { title: 'Performance in the product', detail: 'Campaign health includes execution status and results.', tradeoff: 'The team needed reliable operational data, not only interface changes.' },
    ],
    observed: [
      'Two trigger models supported in one campaign experience',
      'A measurement plan defined active usage, satisfaction, and campaign performance',
    ],
    stillToValidate: [
      'The 50% active-usage target',
      'Measured customer satisfaction over time',
      'Churn and retention impact',
    ],
  },
  '8020-property-list': {
    stakes: 'Investors struggled to configure buying criteria and left the platform to validate individual properties.',
    successDefinition: 'Connect strategy to opportunity assessment, with guided configuration and clear property evidence.',
    intendedMetrics: ['More property engagement and satisfaction', 'Fewer property issues', 'Faster BuyBox setup and fewer errors'],
    evidence: ['Churn feedback and support cases exposed configuration confusion.', 'Usage research showed investors copying addresses into other tools.', 'Score, distress, history and BuyBox fit were important decision signals.'],
    insight: 'The same investor decision begins with strategy and ends with assessing a property.',
    process: [
      { title: 'Map the workflow', detail: 'Connect acquisition goals to property evaluation.' },
      { title: 'Guide configuration', detail: 'Make rule impact visible through live preview and warnings.' },
      { title: 'Prioritize evidence', detail: 'Make the list flexible and property details signal-first.' },
      { title: 'Measure separately', detail: 'Distinguish observed property results from BuyBox release targets.' },
    ],
    decisions: [
      { title: 'Live BuyBox feedback', detail: 'Balance marketing needs, volume and strategy before list generation.' },
      { title: 'Flexible exploration', detail: 'Support comparison through views, filters and configurable columns.' },
      { title: 'Signal-first details', detail: 'Keep score, distress, trends and buying-criteria fit close to the decision.' },
    ],
    observed: ['Property: +50% daily active users', 'Property: over 70% positive post-interaction CSAT', 'Property: about 80% fewer reported issues', 'BuyBox redesign and release criteria defined'],
    stillToValidate: ['BuyBox targets: 20% faster setup, 80% fewer errors, 50% fewer support tickets', 'Whether deeper engagement improves investment decisions'],
  },
  '8020-metrics-hub': {
    stakes: 'Business answers were scattered across six systems, which made operational problems slow to spot and hard for nontechnical teams to investigate.',
    successDefinition: 'Give teams a shared, self-service view of product and operational health without adding another paid software platform.',
    intendedMetrics: [
      'Reduce ad hoc data pulls',
      'Make operational failures visible earlier',
      'Create one trusted language for business health',
    ],
    evidence: [
      'Six systems held different parts of the operating story.',
      'Important failures could look like a product problem, a provider problem, or a data problem.',
      'Nontechnical teams needed answers without writing queries or waiting for an analyst.',
    ],
    insight: 'A useful dashboard begins with a business question, then makes ownership and the next action obvious.',
    process: [
      { title: 'Start with the question', detail: 'Define the decision each view must support.' },
      { title: 'Trace the source', detail: 'Map owners, access risk, and gaps across six systems.' },
      { title: 'Create shared widgets', detail: 'Use one visual language for recurring questions.' },
      { title: 'Monitor the signal', detail: 'Make unusual changes visible before they become bigger losses.' },
      { title: 'Connect to action', detail: 'Show who needs to respond and what to inspect next.' },
    ],
    decisions: [
      { title: 'Question-led navigation', detail: 'Views follow the work people need to do instead of the database structure.', tradeoff: 'Some data appears in more than one business context.' },
      { title: 'Shared widget grammar', detail: 'Teams learn a consistent way to read health and change.', tradeoff: 'Special cases had to fit a limited visual vocabulary.' },
      { title: 'Build on existing tools', detail: 'The hub used current infrastructure with no new software spend.', tradeoff: 'The design worked within the limits of those tools.' },
    ],
    observed: [
      '6 systems connected',
      '91 widgets across 11 business areas',
      'A mail-provider issue was found in month one, then fixed to restore volume and revenue',
      'Properties API activity increased 3x after five blockers were resolved',
    ],
    stillToValidate: [
      'Reduction in recurring ad hoc requests',
      'Time from anomaly to resolution across teams',
      'Long-term adoption by nontechnical users',
    ],
  },
  'habi-funnels': {
    stakes: 'A long qualification flow was asking for too much effort before users could understand the value of continuing.',
    successDefinition: 'Increase qualified conversion while protecting lead quality and making the experience easier to finish on mobile.',
    intendedMetrics: [
      'Increase qualified conversion',
      'Reduce abandonment and time to complete',
      'Protect the quality of submitted leads',
    ],
    evidence: [
      'Behavioral analytics showed where users were leaving the eleven-screen flow.',
      'Not every question needed to appear before the user understood the next step.',
      'The work had to support Colombia and Mexico with a remote product and marketing team.',
    ],
    insight: 'Removing questions alone would not solve the problem. The sequence had to earn each next piece of information.',
    process: [
      { title: 'Find the exits', detail: 'Use behavioral data to locate friction and hesitation.' },
      { title: 'Reorder the value', detail: 'Show why the next answer matters before asking for it.' },
      { title: 'Reduce the path', detail: 'Move from eleven screens to seven with progressive disclosure.' },
      { title: 'Test the change', detail: 'Compare the new sequence while monitoring lead quality.' },
    ],
    decisions: [
      { title: 'Seven purposeful screens', detail: 'The flow keeps only the questions needed for qualification.', tradeoff: 'Secondary information moves later in the journey.' },
      { title: 'Progressive disclosure', detail: 'Complexity appears only after the user has enough context.', tradeoff: 'The team had to define a dependable sequence for every path.' },
      { title: 'Conversion with a quality guardrail', detail: 'The test did not treat more submissions as success on their own.', tradeoff: 'Marketing and product metrics had to be read together.' },
    ],
    observed: [
      'The flow was reduced from 11 screens to 7',
      'Qualified conversion increased 30%',
    ],
    stillToValidate: [
      'A documented baseline, sample size, and test window',
      'Long-term lead quality after the conversion lift',
      'Sustained mobile completion improvement',
    ],
  },
  'freelance-1': {
    stakes: 'Streaming choice can become a long comparison task when people want a good movie but do not want to browse every catalog.',
    successDefinition: 'Explore whether a short, guided conversation could help someone choose a movie in about 30 seconds.',
    intendedMetrics: [
      'Time to a confident decision',
      'Recommendation confidence',
      'Post-selection satisfaction',
    ],
    evidence: [
      'Qualitative conversations explored how people describe mood, company, and viewing context.',
      'A competitor review showed how much effort existing discovery patterns place on browsing.',
      'The concept needed very few branches to keep the decision fast.',
    ],
    insight: 'People often describe the moment they want before they can name the movie they want.',
    process: [
      { title: 'Listen for context', detail: 'Learn how people describe mood, company, and available time.' },
      { title: 'Review the market', detail: 'Compare browsing, filters, lists, and recommendation patterns.' },
      { title: 'Reduce the branches', detail: 'Keep only the questions that materially change a recommendation.' },
      { title: 'Prototype the rhythm', detail: 'Use progressive disclosure to make the conversation feel quick.' },
      { title: 'Plan validation', detail: 'Measure time, confidence, and satisfaction with real users.' },
    ],
    decisions: [
      { title: 'Start with the viewing moment', detail: 'The first questions describe context instead of genre taxonomy.', tradeoff: 'The concept depends on a useful mapping from context to titles.' },
      { title: 'Minimal branching', detail: 'Each answer changes the next prompt or removes options.', tradeoff: 'The flow avoids expert controls in favor of speed.' },
      { title: 'One recommendation at a time', detail: 'The interface creates a decision instead of another catalog.', tradeoff: 'Users need an easy way to reject and refine the suggestion.' },
    ],
    observed: [
      'A focused one-week concept and interactive direction were completed',
      'No launch or product-performance metric is available yet',
    ],
    stillToValidate: [
      'Whether people can decide in about 30 seconds',
      'Confidence in the recommendation',
      'Satisfaction after watching the selected movie',
    ],
  },
};
