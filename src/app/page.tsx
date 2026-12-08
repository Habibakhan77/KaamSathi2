import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { AiSearchSection } from "@/components/home/AiSearchSection";
import { PopularServices } from "@/components/home/PopularServices";
import { FeaturedProviders } from "@/components/home/FeaturedProviders";
import { WhyChoose } from "@/components/home/WhyChoose";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ProviderBand } from "@/components/home/ProviderBand";
import { Testimonials } from "@/components/home/Testimonials";
import { FaqSection, type FaqItem } from "@/components/home/FaqSection";
import { FinalCta } from "@/components/home/FinalCta";

export const metadata: Metadata = {
  title: "KaamSaathi | Find Trusted Local Service Providers in Swat",
  description:
    "Book reliable, CNIC-verified electricians, plumbers, AC technicians, carpenters and more across Swat. Describe the job in English, Urdu, Pashto or Roman Urdu and compare quotes.",
  alternates: { canonical: "/" },
};

const FAQS: FaqItem[] = [
  {
    q: "How does KaamSaathi verify local service providers in Swat?",
    a: "Every technician on KaamSaathi must submit their NADRA CNIC along with trade evidence (such as a vocational training diploma from VTI Swat or verifiable references from recognized hardware stores in Mingora). Our administrative team manually audits and verifies these documents before conferring the verified green badge.",
  },
  {
    q: "Can I describe my problem in Urdu or Pashto?",
    a: "Yes! KaamSaathi features a bilingual natural language parser specifically trained to recognize regional phrasing in English, Urdu, Pashto, and Roman Urdu (e.g. 'Mera AC theek se cool nahi kar raha' or 'Zma da kor bijli breaker trip kigi'). You can even use the microphone button to speak your problem.",
  },
  {
    q: "When and how do I pay the technician?",
    a: "In our current pilot launch, all payments are settled directly between you and the verified provider as Cash on Completion after you have inspected and confirmed satisfaction with the work. Online digital escrow payments via JazzCash, Easypaisa, and Raast are under active development as future enhancements.",
  },
  {
    q: "What if I have an emergency breakdown (e.g. burning odor or water pipe burst)?",
    a: "When our AI detects emergency indicators (such as 'smoke', 'aag', 'spark', or 'flooding'), it marks your request as high urgency, alerts all nearby on-duty verified providers in your part of Swat, and provides pre-arrival safety advisories (such as isolating your main breaker).",
  },
  {
    q: "Is KaamSaathi a real company or an academic capstone project?",
    a: "KaamSaathi is a Final Year BS Software Engineering Capstone Project at the University of Swat, designed and authored by Habiba Khan and Laiba Khaist under the supervision of Muhammad Hamza. It is deployed as a real functional pilot for the Swat community.",
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />
      <AiSearchSection />
      <PopularServices />
      <FeaturedProviders />
      <WhyChoose />
      <HowItWorks />
      <ProviderBand />
      <Testimonials />
      <FaqSection faqs={FAQS} />
      <FinalCta />
    </>
  );
}
