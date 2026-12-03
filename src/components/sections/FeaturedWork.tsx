import React from 'react';
import { Link } from 'react-router-dom';
import { projects } from '@/content/projects';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { IconArrowUpRight, IconNexusMark } from '@/components/icons';

export const FeaturedWork: React.FC = () => {
  const displayProjects = projects.slice(0, 3);
  const hasSampleContent = displayProjects.some((p) => p.isSample);

  return (
    <section className="py-24 lg:py-32 max-w-container mx-auto px-4 sm:px-6 lg:px-8 border-b border-line">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
        <div className="space-y-4 max-w-2xl">
          <div className="flex items-center gap-2">
            <Badge variant="accent">04 / PORTFOLIO</Badge>
            <span className="font-mono text-[10px] tracking-mega text-muted uppercase">
              EXHIBITION
            </span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-5xl lg:text-6xl text-text font-bold tracking-tight">
            WORK THAT SPEAKS{' '}
            <span className="italic font-normal text-accent font-editorial">
              FOR ITSELF.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-muted font-light leading-relaxed font-body">
            A selection of web design, development, and digital application concepts crafted with precision and care.
          </p>
        </div>
        <div>
          <Link to="/portfolio">
            <Button variant="secondary" className="gap-2">
              <span>EXPLORE ALL WORK</span>
              <IconArrowUpRight size={15} />
            </Button>
          </Link>
        </div>
      </div>

      {/* Empty State */}
      {displayProjects.length === 0 ? (
        <div className="p-16 text-center editorial-frame max-w-xl mx-auto space-y-5">
          <div className="w-12 h-12 border border-accent flex items-center justify-center mx-auto text-accent">
            <IconNexusMark size={24} />
          </div>
          <h3 className="font-editorial text-2xl text-text font-bold">
            Our portfolio is being prepared
          </h3>
          <p className="text-sm text-muted font-light">
            Have a project in mind? Be among our first featured clients.
          </p>
          <Link to="/contact">
            <Button variant="primary">START A PROJECT</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Exhibition Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayProjects.map((project, idx) => (
              <div
                key={project.slug}
                className="editorial-frame group flex flex-col justify-between transition-all duration-300"
              >
                {/* Visual Viewport */}
                <div className="p-6 border-b border-line bg-[#0e0e11] space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="tracking-widest uppercase text-muted">
                      EXHIBIT // 0{idx + 1}
                    </span>
                    {project.isSample && (
                      <Badge variant="sample">SAMPLE CONCEPT</Badge>
                    )}
                  </div>

                  {/* Architectural Blueprint Preview Box */}
                  <div className="h-44 p-4 border border-line bg-[#08080a] flex flex-col justify-between group-hover:border-accent/40 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-accent">
                        {project.category}
                      </span>
                      <span className="text-[10px] font-mono text-muted/60">FIG. 0{idx + 1}</span>
                    </div>

                    <div className="space-y-2">
                      <div className="h-2 w-16 bg-line" />
                      <div className="h-3 w-4/5 bg-line/60" />
                    </div>

                    <div className="pt-2 border-t border-line/40 flex items-center justify-between text-[10px] font-mono text-muted/60">
                      <span>Interactive Interface</span>
                      <span>100% Fluid</span>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <h3 className="font-editorial text-2xl text-text font-bold group-hover:text-accent transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-sm text-muted font-light leading-relaxed font-body">
                      {project.summary}
                    </p>
                  </div>

                  {/* Tech specs and link */}
                  <div className="space-y-4 pt-4 border-t border-line">
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="text-[10px] font-mono tracking-wider uppercase px-2.5 py-0.5 border border-line text-muted"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="pt-2">
                      <Link
                        to={`/portfolio/${project.slug}`}
                        className="inline-flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-muted group-hover:text-accent transition-colors"
                      >
                        <span>Case Overview</span>
                        <IconArrowUpRight size={13} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footnote Disclaimer */}
          {hasSampleContent && (
            <div className="p-4 border border-line bg-white/[0.02] max-w-lg mx-auto text-center">
              <p className="text-xs font-mono text-muted/80 italic">
                * Sample concepts shown for illustration. They are not completed client projects.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
