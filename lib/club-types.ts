export type PricingCategory = 'carte' | 'abonnement' | 'coaching';

export interface PricingPlan {
  id: string;
  category: PricingCategory;
  name: string;
  price: string;
  studentPrice?: string;
  commitment: string;
  sessionsOrCredits: string;
  services: string[];
  conditions: string;
  isFeatured: boolean;
  bookingUrl: string;
}

export interface Discipline {
  slug: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  image: string;
  imageAlt: string;
  level: string;
  duration: string;
  maxCapacity: string;
  benefits: string[];
  equipmentNeeded: string[];
  targetProfiles: string[];
  bookingUrl: string;
}

export interface Coach {
  id: string;
  name: string;
  role: string;
  photo: string;
  specialties: string[];
  credentials: string[];
  bio: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  source: string;
  rating: number;
  dateLabel: string;
  comment: string;
  verified: boolean;
}

export interface ResamaniaStep {
  stepNumber: number;
  title: string;
  description: string;
  screenshotUrl: string;
  caption: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ClubFacilityPhoto {
  id: string;
  url: string;
  alt: string;
  label: string;
}

export interface ClubInfo {
  name: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  trialTitle: string;
  trialText: string;
  trialImage: string;
  address: string;
  postalCode: string;
  city: string;
  area: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsappUrl: string;
  email: string;
  resamaniaUrl: string;
  instagramUrl: string;
  googleReviewsUrl: string;
  googleRating: string;
  googleReviewsCount: string;
  hoursWeek: string;
  hoursSunday: string;
  surfaceArea: string;
  parkingInfo: string;
  maxGroupSize: string;
}

export interface ClubData {
  clubInfo: ClubInfo;
  disciplines: Discipline[];
  pricingPlans: PricingPlan[];
  coaches: Coach[];
  reviews: ReviewItem[];
  resamaniaSteps: ResamaniaStep[];
  faqs: FaqItem[];
  facilityPhotos: ClubFacilityPhoto[];
  updatedAt: string;
}
