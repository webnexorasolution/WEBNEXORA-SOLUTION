import React from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';

export const WebsiteMaintenancePage: React.FC = () => {
  return (
    <PageLayout>
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Badge variant="mono">WEBSITE MAINTENANCE</Badge>
        <h1 className="text-4xl font-heading font-extrabold text-text mt-3">
          KEEP YOUR WEBSITE UPDATED, SECURE, AND RUNNING.
        </h1>
        <p className="text-muted mt-2">Professional care and proactive support beyond launch.</p>
      </div>
    </PageLayout>
  );
};
