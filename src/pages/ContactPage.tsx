import React from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';

export const ContactPage: React.FC = () => {
  return (
    <PageLayout>
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Badge variant="mono">05 / CONTACT</Badge>
        <h1 className="text-4xl font-heading font-extrabold text-text mt-3">
          LET'S TALK ABOUT YOUR PROJECT.
        </h1>
        <p className="text-muted mt-2">Tell us what you're planning to build. Share your idea, requirements, and goals.</p>
      </div>
    </PageLayout>
  );
};
