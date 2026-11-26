export interface Section {
  title: string;
  description: string;
  placeholderText?: string;
  content?: string;
  image?: string;
}

export interface ProjectImage {
  src: string;
  alt: string;
  caption?: string;
  /** Art-directed cover for compact cards and the split presentation layout. */
  compactSrc?: string;
  compactSrcSet?: string;
  responsive?: {
    width: number;
    height: number;
    srcSet: string;
    avifSrcSet?: string;
  };
}

export interface ProjectNarrativeChapter {
  label: string;
  title: string;
  paragraphs: string[];
  highlights?: string[];
}

export interface ProjectNarrative {
  introduction: {
    company: string;
    industry: string;
    year: string;
    summary: string;
  };
  role: {
    title: string;
    responsibilities: string[];
    collaborators?: string[];
  };
  challenge: {
    summary: string;
    painPoints: string[];
    constraints: string[];
    insights: string[];
  };
  approach: string[];
  outcome: string[];
  chapters?: ProjectNarrativeChapter[];
}

export interface CaseStudySnapshot {
  businessProblem: string;
  discoveryAndConstraints: string;
  keyDesignDecision: string;
  observedImpact: string;
}

export interface Project {
  id: string;
  title: string;
  /** Curiosity-led copy used only in the Selected Work card. */
  showcaseTitle?: string;
  showcasePreview?: string;
  subtitle: string;
  category: '8020REI' | '8020IQ' | 'Habi' | 'Freelance' | 'Independent';
  type: string;
  role: string;
  duration: string;
  tools: string[];
  tags: string[];
  thumbnailGradient: string;
  previewImageIndex?: number;
  previewImagePosition?: string;
  coverImage?: ProjectImage;
  caseStudySnapshot?: CaseStudySnapshot;
  narrative: ProjectNarrative;
  images: ProjectImage[];
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  description: string[];
  secondaryRole?: string;
  secondaryPeriod?: string;
  secondaryLocation?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}
