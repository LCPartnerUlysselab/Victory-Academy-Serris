import { getClubData } from '@/lib/club-store';
import SiteHeader from '@/components/SiteHeader';
import HeroSection from '@/components/HeroSection';
import DisciplinesSection from '@/components/DisciplinesSection';
import PlanningSection from '@/components/PlanningSection';
import PricingSection from '@/components/PricingSection';
import BoxinKidsSection from '@/components/BoxinKidsSection';
import TrialAndResamaniaSection from '@/components/TrialAndResamaniaSection';
import ReviewsAndProfilesSection from '@/components/ReviewsAndProfilesSection';
import CoachesAndClubSection from '@/components/CoachesAndClubSection';
import EntrepriseSection from '@/components/EntrepriseSection';
import FaqContactFooter from '@/components/FaqContactFooter';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getClubData();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader resamaniaUrl={data.clubInfo.resamaniaUrl} />
      <main className="flex-1">
        <HeroSection clubInfo={data.clubInfo} />
        <DisciplinesSection disciplines={data.disciplines} />
        <PlanningSection clubInfo={data.clubInfo} />
        <PricingSection
          plans={data.pricingPlans}
          resamaniaUrl={data.clubInfo.resamaniaUrl}
        />
        <BoxinKidsSection clubInfo={data.clubInfo} />
        <TrialAndResamaniaSection
          clubInfo={data.clubInfo}
          disciplines={data.disciplines}
          resamaniaSteps={data.resamaniaSteps}
        />
        <ReviewsAndProfilesSection
          clubInfo={data.clubInfo}
          reviews={data.reviews}
        />
        <CoachesAndClubSection
          coaches={data.coaches}
          clubInfo={data.clubInfo}
          facilityPhotos={data.facilityPhotos}
        />
        <EntrepriseSection />
      </main>
      <FaqContactFooter
        clubInfo={data.clubInfo}
        disciplines={data.disciplines}
        faqs={data.faqs}
      />
    </div>
  );
}
