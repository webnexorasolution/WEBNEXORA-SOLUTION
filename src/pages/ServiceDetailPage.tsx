import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  return (
    <PageLayout>
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Badge variant="mono">SERVICE DETAIL / {slug}</Badge>
        <h1 className="text-4xl font-heading font-extrabold text-text mt-3 capitalize">
          {slug?.replace(/-/g, ' ')}
        </h1>
        <p className="text-muted mt-2">Comprehensive service capabilities and deliverables.</p>
        <div className="mt-6">
          <Link to={`/contact?service=${slug}`}>
            <Button variant="primary">Discuss Your Project</Button>
          </Link>
        </div>
      </div>
    </PageLayout>
  );
};
