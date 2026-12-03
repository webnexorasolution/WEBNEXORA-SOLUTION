import React from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';

export const BlogIndexPage: React.FC = () => {
  return (
    <PageLayout>
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Badge variant="mono">INSIGHTS & GUIDES</Badge>
        <h1 className="text-4xl font-heading font-extrabold text-text mt-3">
          WEBNEXORA BLOG
        </h1>
        <p className="text-muted mt-2">Practical guides and perspectives on digital growth, design, and web technology.</p>
      </div>
    </PageLayout>
  );
};
