import React from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <PageLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Badge variant="mono">LEGAL</Badge>
        <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-text mt-3">
          Privacy Policy
        </h1>
        <p className="text-muted mt-2">Information collection and data handling practices at Webnexora Solution.</p>
      </div>
    </PageLayout>
  );
};
