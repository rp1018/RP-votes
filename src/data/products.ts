export type ProductId = 'studioflow' | 'freelance_video';

export interface ProductFeature {
  title: string;
  description: string;
}

export interface ProductIdea {
  id: ProductId;
  badge: string;
  name: string;
  tagline: string;
  audience: string;
  summary: string;
  problemTitle: string;
  problemDescription: string;
  solutionSummary: string;
  accentHex: string;
  features: ProductFeature[];
  workflowSteps?: string[];
  importantNote?: string;
}

export const STUDIOFLOW: ProductIdea = {
  id: 'studioflow',
  badge: 'Idea 01',
  name: 'StudioFlow',
  tagline: 'One organised workspace for small wedding and event photo/video studios.',
  audience: 'Built for small photography & videography studio owners and their teams',
  summary:
    'A studio management platform that brings client enquiries, event schedules, team assignments, editing progress, album printing, and payments into one clear place.',
  problemTitle: 'Why studios struggle today',
  problemDescription:
    'Most small studios run their daily work across scattered WhatsApp chats, phone calls, notebooks, and spreadsheets. When multiple weddings or events happen in the same month, it becomes hard to remember who paid an advance, which editor has the footage, or whether an album is ready.',
  solutionSummary:
    'StudioFlow replaces scattered messages and manual records with one structured system so studio owners can track every client from first enquiry to final album delivery.',
  accentHex: '#D4A853',
  features: [
    {
      title: 'Enquiry management',
      description: 'Keep track of every new customer enquiry so no potential booking slips through the cracks.',
    },
    {
      title: 'Booking management',
      description: 'Organise confirmed bookings, package details, dates, and client requirements in one place.',
    },
    {
      title: 'Event management',
      description: 'Manage multiple events (like engagement, haldi, wedding, and reception) under the same customer.',
    },
    {
      title: 'Team management',
      description: 'Assign photographers, videographers, and editors to each event with clear responsibilities.',
    },
    {
      title: 'Editing progress',
      description: 'Track whether photo selection, colour grading, and video editing are pending, in progress, or done.',
    },
    {
      title: 'Album management',
      description: 'Follow album layout design, client approval, printing status, and final physical delivery.',
    },
    {
      title: 'Payment tracking',
      description: 'Record advance payments, pending balances, and completed payments for every booking.',
    },
    {
      title: 'Client updates',
      description: 'Let customers check the live progress of their photos, videos, and albums without calling repeatedly.',
    },
  ],
};

export const FREELANCE_VIDEO: ProductIdea = {
  id: 'freelance_video',
  badge: 'Idea 02',
  name: 'Freelance Video Platform',
  tagline: 'A clear video-review, revision, and payment-gated delivery platform for freelance editors.',
  audience: 'Built for independent freelance video editors and the clients who hire them',
  summary:
    'A dedicated platform where freelance video editors share completed cuts, collect organised revision requests, upload updated versions, and unlock final downloads once payment is confirmed.',
  problemTitle: 'Why freelance video delivery breaks down',
  problemDescription:
    'Freelance editors and clients often lack a clear, organised process for reviewing videos, requesting changes, and completing payments. Files get lost across Drive links, feedback arrives in messy chat messages, and both sides worry about trust when money and final files change hands.',
  solutionSummary:
    'This platform gives editors and clients one transparent workspace with versioned previews, structured revision requests, and download access tied to confirmed payment.',
  accentHex: '#6BA4E8',
  workflowSteps: [
    'A freelance video editor uploads the completed video to the platform.',
    'The platform generates a clean, shareable review link.',
    'The editor sends the link to the client.',
    'The client opens the link and watches the video preview.',
    'If the client is satisfied, they can make the payment directly.',
    'Once payment is successfully confirmed, the client gets access to download the final video.',
    'If the client wants changes, they submit a revision request through the platform.',
    'The editor receives a notification about the requested changes.',
    'The editor updates the video and uploads the revised version.',
    'The client reviews the updated video and can approve it or request another revision.',
  ],
  features: [
    {
      title: 'Video upload & shareable links',
      description: 'Upload completed edits and generate a single private link to send to your client.',
    },
    {
      title: 'Client video preview',
      description: 'Clients can watch the video smoothly in their browser before downloading the final file.',
    },
    {
      title: 'Revision requests',
      description: 'Clients submit clear, structured change requests directly on the platform instead of scattered texts.',
    },
    {
      title: 'Editor notifications',
      description: 'Editors get notified immediately whenever a client submits feedback or requests a revision.',
    },
    {
      title: 'Video version management',
      description: 'Keep v1, v2, and final cuts neatly organised so nobody reviews the wrong file.',
    },
    {
      title: 'Payment integration',
      description: 'Connect payment checkout directly into the client approval step.',
    },
    {
      title: 'Download after confirmed payment',
      description: 'Final high-resolution download access unlocks only after payment confirmation.',
    },
    {
      title: 'Clear review & approval record',
      description: 'Both the editor and client have a transparent history of versions, feedback, and approvals.',
    },
  ],
  importantNote:
    'Note: This platform is not a guaranteed escrow service. Payment protection, refunds, and dispute handling would need to be properly designed and supported by an approved payment provider.',
};

export const PRODUCTS: ProductIdea[] = [STUDIOFLOW, FREELANCE_VIDEO];
