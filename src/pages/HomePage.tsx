import React from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Hero } from '@/components/sections/Hero';
import { ServicesPreview } from '@/components/sections/ServicesPreview';
import { WhyUs } from '@/components/sections/WhyUs';
import { Process } from '@/components/sections/Process';
import { FeaturedWork } from '@/components/sections/FeaturedWork';
import { FinalCTA } from '@/components/sections/FinalCTA';

export const HomePage: React.FC = () => {
  return (
    <PageLayout>
      {/* 7.1 Hero Section */}
      <Hero />

      {/* 7.2 Services Preview Section */}
      <ServicesPreview />

      {/* 7.3 Why Choose Us Section */}
      <WhyUs />

      {/* 7.4 Process Section */}
      <Process />

      {/* 7.5 Featured Work Section */}
      <FeaturedWork />

      {/* 7.6 Final CTA Section */}
      <FinalCTA />
    </PageLayout>
  );
};

export default HomePage;
