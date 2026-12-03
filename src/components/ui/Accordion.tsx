import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { IconChevronDown } from '@/components/icons';
import { motion, AnimatePresence } from 'framer-motion';

export interface AccordionItem {
  id: string;
  question: string;
  answer: string | React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  defaultOpenId?: string;
  allowMultiple?: boolean;
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  items,
  defaultOpenId,
  allowMultiple = false,
  className = '',
}) => {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenId ? [defaultOpenId] : []);

  const toggle = (id: string) => {
    if (allowMultiple) {
      setOpenIds(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      );
    } else {
      setOpenIds(prev => (prev.includes(id) ? [] : [id]));
    }
  };

  return (
    <div className={cn("divide-y divide-line border-y border-line", className)}>
      {items.map((item, index) => {
        const isOpen = openIds.includes(item.id);
        const romanIndex = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][index] || `0${index + 1}`;

        return (
          <div key={item.id} className="py-5 editorial-rule">
            <button
              type="button"
              onClick={() => toggle(item.id)}
              aria-expanded={isOpen}
              aria-controls={`accordion-content-${item.id}`}
              className="flex w-full items-start justify-between text-left group cursor-pointer"
            >
              <div className="flex items-start gap-5 pr-4">
                <span className="font-mono text-xs text-accent/80 pt-1">
                  {romanIndex}
                </span>
                <span className="font-editorial text-lg sm:text-2xl text-text group-hover:text-accent transition-colors">
                  {item.question}
                </span>
              </div>
              <div className="pt-1.5 shrink-0">
                <IconChevronDown
                  size={18}
                  className={cn(
                    "text-muted group-hover:text-accent transition-transform duration-300",
                    isOpen && "rotate-180 text-accent"
                  )}
                />
              </div>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`accordion-content-${item.id}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <div className="pl-8 sm:pl-10 pt-3 pb-2 text-sm sm:text-base text-muted leading-relaxed font-body">
                    <p className="max-w-3xl">{item.answer}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
