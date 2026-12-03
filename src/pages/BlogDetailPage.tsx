import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  return (
    <PageLayout>
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Badge variant="mono">ARTICLE / {slug}</Badge>
        <h1 className="text-4xl font-heading font-extrabold text-text mt-3 capitalize">
          {slug?.replace(/-/g, ' ')}
        </h1>
        <div className="mt-6">
          <Link to="/blog">
            <Button variant="secondary">Back to Articles</Button>
          </Link>
        </div>
      </div>
    </PageLayout>
  );
};
