import type { CuratedEC } from './types';

export const EC_DOMAINS = [
  'STEM',
  'Leadership',
  'Arts & Creative',
  'Sports',
  'Social Impact',
  'Business & Economics',
  'Academic Distinction',
  'Global Exposure',
  'Other',
] as const;

export type ECDomain = (typeof EC_DOMAINS)[number];

export const CURATED_ECS: CuratedEC[] = [
    // --- STEM ---
    { id: 'stem1', domain: 'STEM', title: 'USACO Platinum Division', tier: 1, selectivity: 9, impactScale: 'National', leadership: 2, duration: 6, initiative: 8 },
    { id: 'stem2', domain: 'STEM', title: 'Publish Original Research in Journal', tier: 1, selectivity: 8, impactScale: 'National', leadership: 5, duration: 9, initiative: 10 },
    { id: 'stem3', domain: 'STEM', title: 'Intel ISEF Finalist', tier: 1, selectivity: 10, impactScale: 'International', leadership: 4, duration: 8, initiative: 9 },
    { id: 'stem4', domain: 'STEM', title: 'Founder of Popular Open-Source Project', tier: 1, selectivity: 8, impactScale: 'National', leadership: 10, duration: 10, initiative: 10 },
    { id: 'stem_new1', domain: 'STEM', title: 'International Math Olympiad (IMO) Medalist', tier: 1, selectivity: 10, impactScale: 'International', leadership: 2, duration: 9, initiative: 7 },
    { id: 'stem_new2', domain: 'STEM', title: 'Google Science Fair Global Finalist', tier: 1, selectivity: 10, impactScale: 'International', leadership: 3, duration: 8, initiative: 9 },
    { id: 'stem5', domain: 'STEM', title: 'President of School Robotics Club', tier: 2, selectivity: 6, impactScale: 'Local', leadership: 9, duration: 8, initiative: 6 },
    { id: 'stem6', domain: 'STEM', title: 'State Science Olympiad Winner', tier: 2, selectivity: 7, impactScale: 'State', leadership: 3, duration: 5, initiative: 6 },
    { id: 'stem7', domain: 'STEM', title: 'Developed a Mobile App with 10k+ Downloads', tier: 2, selectivity: 6, impactScale: 'National', leadership: 4, duration: 7, initiative: 8 },
    { id: 'stem_new3', domain: 'STEM', title: 'Website for Local Business/NGO', tier: 3, selectivity: 4, impactScale: 'Local', leadership: 3, duration: 4, initiative: 5 },
    { id: 'stem8', domain: 'STEM', title: 'Member of Competitive Coding Club', tier: 3, selectivity: 5, impactScale: 'Local', leadership: 2, duration: 6, initiative: 4 },
    { id: 'stem9', domain: 'STEM', title: 'Tutor for High School Math/Physics', tier: 3, selectivity: 4, impactScale: 'Local', leadership: 3, duration: 7, initiative: 3 },
    { id: 'stem_new4', domain: 'STEM', title: 'Built a Custom Gaming PC', tier: 4, selectivity: 2, impactScale: 'Local', leadership: 1, duration: 2, initiative: 3 },

    // --- Leadership ---
    { id: 'lead1', domain: 'Leadership', title: 'Founder of a Non-Profit with National Reach', tier: 1, selectivity: 8, impactScale: 'National', leadership: 10, duration: 10, initiative: 10 },
    { id: 'lead2', domain: 'Leadership', title: 'Student Body President', tier: 1, selectivity: 7, impactScale: 'Local', leadership: 10, duration: 5, initiative: 7 },
    { id: 'lead3', domain: 'Leadership', title: 'Debate Team Captain (National Champions)', tier: 1, selectivity: 9, impactScale: 'National', leadership: 8, duration: 8, initiative: 6 },
    { id: 'lead_new1', domain: 'Leadership', title: 'Model UN - Best Delegate at International Conference', tier: 1, selectivity: 9, impactScale: 'International', leadership: 3, duration: 7, initiative: 6 },
    { id: 'lead_new2', domain: 'Leadership', title: 'Organized a State-Level TEDx Event', tier: 2, selectivity: 7, impactScale: 'State', leadership: 9, duration: 5, initiative: 8 },
    { id: 'lead4', domain: 'Leadership', title: 'Organized a Large-Scale Charity Event (>100 people)', tier: 2, selectivity: 6, impactScale: 'Local', leadership: 9, duration: 4, initiative: 8 },
    { id: 'lead5', domain: 'Leadership', title: 'Editor-in-Chief of School Newspaper', tier: 2, selectivity: 5, impactScale: 'Local', leadership: 8, duration: 7, initiative: 5 },
    { id: 'lead_new3', domain: 'Leadership', title: 'Class Representative', tier: 3, selectivity: 4, impactScale: 'Local', leadership: 5, duration: 4, initiative: 3 },
    { id: 'lead6', domain: 'Leadership', title: 'Treasurer of a Large School Club', tier: 3, selectivity: 4, impactScale: 'Local', leadership: 6, duration: 5, initiative: 3 },

    // --- Arts & Creative ---
    { id: 'art1', domain: 'Arts & Creative', title: 'Solo Performance at Carnegie Hall', tier: 1, selectivity: 10, impactScale: 'International', leadership: 2, duration: 10, initiative: 7 },
    { id: 'art2', domain: 'Arts & Creative', title: 'National Scholastic Art & Writing Gold Medal', tier: 1, selectivity: 9, impactScale: 'National', leadership: 1, duration: 6, initiative: 8 },
    { id: 'art_new1', domain: 'Arts & Creative', title: 'YouTube Channel with 100k+ Subscribers', tier: 1, selectivity: 8, impactScale: 'International', leadership: 6, duration: 9, initiative: 9 },
    { id: 'art_new2', domain: 'Arts & Creative', title: 'Self-Published a Novel/Poetry Collection', tier: 2, selectivity: 6, impactScale: 'National', leadership: 2, duration: 7, initiative: 8 },
    { id: 'art_new3', domain: 'Arts & Creative', title: 'Photography Featured in a Local Gallery', tier: 2, selectivity: 5, impactScale: 'Local', leadership: 2, duration: 6, initiative: 5 },
    { id: 'art3', domain: 'Arts & Creative', title: 'Lead Role in a Major School Theatre Production', tier: 2, selectivity: 6, impactScale: 'Local', leadership: 3, duration: 5, initiative: 4 },
    { id: 'art4', domain: 'Arts & Creative', title: 'All-State Orchestra First Chair', tier: 2, selectivity: 8, impactScale: 'State', leadership: 2, duration: 8, initiative: 5 },
    { id: 'art5', domain: 'Arts & Creative', title: 'Maintained a Popular Art/Design Blog', tier: 3, selectivity: 5, impactScale: 'National', leadership: 2, duration: 7, initiative: 6 },
    { id: 'art6', domain: 'Arts & Creative', title: 'Member of School Choir', tier: 4, selectivity: 3, impactScale: 'Local', leadership: 1, duration: 6, initiative: 2 },

    // --- Sports ---
    { id: 'sport1', domain: 'Sports', title: 'Varsity Team Captain (State Champions)', tier: 1, selectivity: 8, impactScale: 'State', leadership: 9, duration: 9, initiative: 5 },
    { id: 'sport2', domain: 'Sports', title: 'National-Level Individual Medalist', tier: 1, selectivity: 9, impactScale: 'National', leadership: 2, duration: 10, initiative: 6 },
    { id: 'sport3', domain: 'Sports', title: 'Recruited College Athlete Prospect (D1)', tier: 1, selectivity: 8, impactScale: 'National', leadership: 3, duration: 10, initiative: 4 },
    { id: 'sport_new1', domain: 'Sports', title: 'Martial Arts Black Belt', tier: 2, selectivity: 6, impactScale: 'National', leadership: 3, duration: 10, initiative: 5 },
    { id: 'sport4', domain: 'Sports', title: 'Varsity Team Member (4 years)', tier: 2, selectivity: 5, impactScale: 'Local', leadership: 4, duration: 10, initiative: 3 },
    { id: 'sport5', domain: 'Sports', title: 'Coach for a Youth Sports Team', tier: 3, selectivity: 4, impactScale: 'Local', leadership: 7, duration: 5, initiative: 6 },
    { id: 'sport_new2', domain: 'Sports', title: 'Completed a Full Marathon', tier: 3, selectivity: 5, impactScale: 'Local', leadership: 1, duration: 6, initiative: 5 },
    { id: 'sport6', domain: 'Sports', title: 'Junior Varsity Team Member', tier: 4, selectivity: 3, impactScale: 'Local', leadership: 2, duration: 6, initiative: 2 },
    
    // --- Social Impact ---
    { id: 'social1', domain: 'Social Impact', title: 'Founded Successful Community-Wide Initiative', tier: 1, selectivity: 8, impactScale: 'Local', leadership: 10, duration: 8, initiative: 9 },
    { id: 'social_new1', domain: 'Social Impact', title: 'Internship at a Major Human Rights NGO', tier: 2, selectivity: 7, impactScale: 'National', leadership: 3, duration: 3, initiative: 5 },
    { id: 'social2', domain: 'Social Impact', title: 'Consistent Volunteering (150+ hours at one place)', tier: 2, selectivity: 5, impactScale: 'Local', leadership: 2, duration: 9, initiative: 4 },
    { id: 'social_new2', domain: 'Social Impact', title: 'Organized a Major Fundraising Campaign (>$5k)', tier: 2, selectivity: 6, impactScale: 'Local', leadership: 8, duration: 4, initiative: 7 },
    { id: 'social_new3', domain: 'Social Impact', title: 'Taught English in a Rural Area during Summer', tier: 3, selectivity: 4, impactScale: 'Local', leadership: 5, duration: 2, initiative: 6 },
    { id: 'social3', domain: 'Social Impact', title: 'Volunteering at an Animal Shelter', tier: 3, selectivity: 3, impactScale: 'Local', leadership: 1, duration: 7, initiative: 2 },
    { id: 'social4', domain: 'Social Impact', title: 'Member of School Environmental Club', tier: 4, selectivity: 3, impactScale: 'Local', leadership: 2, duration: 5, initiative: 3 },

    // --- Business & Economics ---
    { id: 'biz1', domain: 'Business & Economics', title: 'FBLA National Winner', tier: 1, selectivity: 9, impactScale: 'National', leadership: 4, duration: 6, initiative: 7 },
    { id: 'biz2', domain: 'Business & Economics', title: 'Started a Business with Proven Revenue ($5k+)', tier: 1, selectivity: 7, impactScale: 'Local', leadership: 10, duration: 8, initiative: 10 },
    { id: 'biz_new1', domain: 'Business & Economics', title: 'National Winner of a Stock Market Competition', tier: 2, selectivity: 8, impactScale: 'National', leadership: 2, duration: 4, initiative: 6 },
    { id: 'biz_new2', domain: 'Business & Economics', title: 'Summer Internship at a Venture Capital Firm', tier: 2, selectivity: 7, impactScale: 'State', leadership: 2, duration: 2, initiative: 5 },
    { id: 'biz3', domain: 'Business & Economics', title: 'Internship at a Local Company/Startup', tier: 3, selectivity: 5, impactScale: 'Local', leadership: 2, duration: 3, initiative: 4 },
    { id: 'biz4', domain: 'Business & Economics', title: 'Member of School Investment Club', tier: 3, selectivity: 4, impactScale: 'Local', leadership: 3, duration: 5, initiative: 4 },
    
    // --- Global Exposure ---
    { id: 'global1', domain: 'Global Exposure', title: 'Year-long study abroad program', tier: 1, selectivity: 7, impactScale: 'International', leadership: 3, duration: 10, initiative: 6 },
    { id: 'global2', domain: 'Global Exposure', title: 'Presented at an International Conference', tier: 1, selectivity: 8, impactScale: 'International', leadership: 2, duration: 2, initiative: 7 },
    { id: 'global3', domain: 'Global Exposure', title: 'Summer language immersion program abroad', tier: 2, selectivity: 6, impactScale: 'International', leadership: 1, duration: 3, initiative: 5 },
    { id: 'global4', domain: 'Global Exposure', title: 'Participated in a cultural exchange program', tier: 3, selectivity: 5, impactScale: 'International', leadership: 1, duration: 2, initiative: 3 }
];
