import React from 'react';
import { Link } from 'react-router-dom';
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { IconArrowUpRight, IconNexusMark } from '@/components/icons';

export const NotFoundPage: React.FC = () => {
  return (
    <PageLayout>
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-24 relative bg-editorial-grain">
        <div className="max-w-xl mx-auto text-center space-y-6 editorial-frame p-10 sm:p-14">
          <div className="flex justify-center">
            <Badge variant="accent">CATALOG ERROR // 404</Badge>
          </div>

          <div className="inline-flex items-center justify-center w-14 h-14 border border-line text-accent">
            <IconNexusMark size={28} />
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl tracking-tight text-text font-bold">
            PAGE NOT FOUND
          </h1>

          <p className="text-muted text-base max-w-md mx-auto leading-relaxed font-light font-body">
            The manuscript or directory you are seeking does not exist, has been archived, or the link may have evolved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link to="/">
              <Button variant="primary">
                Return to Overview
              </Button>
            </Link>
            <Link to="/services">
              <Button variant="outline" className="gap-2">
                <span>Explore Disciplines</span>
                <IconArrowUpRight size={14} />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};
