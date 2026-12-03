import React from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';

export const PortfolioIndexPage: React.FC = () => {
  return (
    <PageLayout>
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Badge variant="mono">PORTFOLIO</Badge>
        <h1 className="text-4xl font-heading font-extrabold text-text mt-3">
          WORK THAT SPEAKS FOR ITSELF.
        </h1>
        <p className="text-muted mt-2">Explore our web design, development, and application projects.</p>
      </div>
    </PageLayout>
  );
};
