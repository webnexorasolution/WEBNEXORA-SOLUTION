import React from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';

export const ServicesIndexPage: React.FC = () => {
  return (
    <PageLayout>
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Badge variant="mono">01 / SERVICES</Badge>
        <h1 className="text-4xl font-heading font-extrabold text-text mt-3">
          DIGITAL SOLUTIONS, BUILT AROUND YOU.
        </h1>
        <p className="text-muted mt-2">Every business has different goals. We provide web solutions tailored to your requirements, audience, and ambitions.</p>
      </div>
    </PageLayout>
  );
};
