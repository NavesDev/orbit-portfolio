import type { SiteContent } from '../types';

/**
 * The required locale (FR-34): every key here must exist, because this is what
 * renders when `pt-BR` has no translation for a field.
 * */
export const enUS: SiteContent = {
  nav: {
    mark: 'Davi Naves',
    skipToContent: 'Skip to content',
  },
  languageSwitcher: {
    label: 'Language',
    localeLabels: { 'en-US': 'EN', 'pt-BR': 'PT' },
    localeNames: { 'en-US': 'English (EN)', 'pt-BR': 'Portuguese (PT)' },
  },
  hero: {
    availability: {
      open: 'Available for new projects',
      closed: 'Not taking new projects',
    },
    headline: {
      lead: 'Systems that ',
      emphasis: 'really work',
      trail: ', not just in the demo.',
    },
    scrollCue: 'Scroll to explore',
  },
  projects: {
    kicker: 'Selected work',
    heading: 'Each card below is a real problem solved start to finish.',
    viewAll: 'See all projects',
    empty: 'No featured projects yet.',
    detailsCta: 'View details',
    repoCta: 'Repository',
    tagsHeading: 'Tags',
    skillsHeading: 'Applied skills',
    backCta: 'Back to home',
    allHeading: 'All projects',
    allEmpty: 'No projects published yet.',
    screenshotLabel: 'Screenshot',
    gallery: {
      label: 'Screenshots',
      show: 'Show screenshot',
      previous: 'Previous screenshot',
      next: 'Next screenshot',
      close: 'Close',
    },
  },
  timeline: {
    kicker: 'Trajectory',
    heading: 'Education and experience, on the same timeline.',
    kindLabels: {
      professional: 'Professional',
      academic: 'Academic',
      certification: 'Certification',
    },
    ongoing: {
      professional: 'present',
      academic: 'present',
      certification: 'no expiry',
    },
    detailsCta: 'View details',
    empty: 'Nothing on the timeline yet.',
    showMore: 'Show more of the trajectory',
    showMoreError: 'The rest of the trajectory could not be loaded. Try again.',
    closeModal: 'Close',
    credentialCta: 'Verify credential',
    skillsHeading: 'Skills',
  },
  skills: {
    kicker: 'Skills',
    heading: 'Each technology, with the place it was used.',
    hint: 'The closer to the center, the more projects and roles use it.',
    center: 'Davi Naves',
    filterLabel: 'Categories',
    allCategories: 'All',
    categoryLabels: {
      frontend: 'Frontend',
      backend: 'Backend',
      data: 'Data',
      tooling: 'Tooling',
    },
    pause: 'Pause',
    play: 'Resume',
    empty: 'No skills published yet.',
    project: 'Project',
    closeModal: 'Close',
  },
  notFound: {
    heading: 'Page not found',
    body: 'The page you are looking for does not exist.',
    backCta: 'Back to home',
  },
  band: {
    label: 'By the numbers',
    statLabels: {
      commits: 'public commits',
      pullRequests: 'public pull requests',
      coffee: 'cups of coffee this year',
      years: 'years coding',
    },
    missingNote: 'Some figures could not be read from GitHub right now.',
    unavailable: 'unavailable',
  },
  closing: {
    headline: {
      lead: "Let's build something ",
      emphasis: 'done right',
      trail: '.',
    },
    action: 'Start a conversation',
    linksLabel: 'Links and contact',
  },
  auth: {
    signInHeading: 'Sign in to edit the site',
    signInBody: "Only the author's account can publish content.",
    signInAction: 'Sign in with GitHub',
    notTheAuthor: "Sign-in failed. Only the author's account can edit this site.",
    consentHeading: 'wants to edit this site',
    consentBody: 'If you allow it, it can:',
    returnsTo: 'Allowing sends you back to',
    loopbackWarning:
      'The app runs on this computer. Allow it only if you have just started the connection.',
    scopeLabels: {
      'content:read': 'Read all content, drafts included',
      'content:write': 'Create, edit, publish and unpublish',
      'content:delete': 'Delete content permanently',
      offline_access: 'Stay connected',
    },
    allow: 'Allow',
    deny: 'Deny',
    expired: 'This request has expired or is not valid. Connect again from the app.',
    failed: 'That did not work. Try again.',
  },
  loading: {
    messages: {
      projects: 'Loading projects…',
      project: 'Loading project…',
      timeline: 'Loading timeline…',
      skills: 'Loading skills…',
      band: 'Loading figures…',
      links: 'Loading contacts…',
    },
    failed: 'This part could not be loaded.',
    retry: 'Try again',
  },
};
