import HeroSection from './HeroSection'
import HowItWorksSection from './HowItWorksSection'
import VehicleSection from './VehicleSection'
import FeaturesSection from './FeaturesSection'
import SharedRideSection from './SharedRideSection'
import SafetySection from './SafetySection'
import BenefitsSection from './BenefitsSection'
import FAQSection from './FAQSection'
import CtaBand from './CtaBand'

export default function HomePage() {
  return (
    <div>
      <HeroSection />
      <HowItWorksSection />
      <VehicleSection />
      <FeaturesSection />
      <SharedRideSection />
      <SafetySection />
      <BenefitsSection />
      <FAQSection />
      <CtaBand />
    </div>
  )
}
