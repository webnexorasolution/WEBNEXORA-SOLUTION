import React from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';

export const AboutPage: React.FC = () => {
  return (
    <PageLayout>
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Badge variant="mono">02 / ABOUT</Badge>
        <h1 className="text-4xl font-heading font-extrabold text-text mt-3">
          ABOUT WEBNEXORA SOLUTION
        </h1>
        <p className="text-muted mt-2">Your Vision. Our Expertise. A Better Digital Future.</p>
      </div>
    </PageLayout>
  );
};
