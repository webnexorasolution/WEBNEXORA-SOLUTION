import React from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';

export const PricingPage: React.FC = () => {
  return (
    <PageLayout>
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Badge variant="mono">PRICING</Badge>
        <h1 className="text-4xl font-heading font-extrabold text-text mt-3">
          TRANSPARENT & TAILORED PROPOSALS
        </h1>
        <p className="text-muted mt-2">Clear scope and pricing discussed before work begins.</p>
      </div>
    </PageLayout>
  );
};
