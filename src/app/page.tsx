import { FeaturesSection } from '@/components/FeaturesSection';
import {
  FaqSection,
  Footer,
  MakerSection,
  WhySection,
} from '@/components/StaticSections';
import { VeloxExperience } from '@/components/VeloxExperience';
import { VeloxShowcase } from '@/components/VeloxShowcase';

export default function HomePage() {
  return (
    <VeloxExperience
      showcaseSlot={<VeloxShowcase />}
      featuresSlot={<FeaturesSection />}
      staticAfterSlot={
        <>
          <WhySection />
          <FaqSection />
          <MakerSection />
        </>
      }
      footerSlot={<Footer />}
    />
  );
}
