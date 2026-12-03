import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { HomePage } from '@/pages/HomePage';
import { AboutPage } from '@/pages/AboutPage';
import { ServicesIndexPage } from '@/pages/ServicesIndexPage';
import { ServiceDetailPage } from '@/pages/ServiceDetailPage';
import { PortfolioIndexPage } from '@/pages/PortfolioIndexPage';
import { PortfolioDetailPage } from '@/pages/PortfolioDetailPage';
import { PricingPage } from '@/pages/PricingPage';
import { WebsiteMaintenancePage } from '@/pages/WebsiteMaintenancePage';
import { BlogIndexPage } from '@/pages/BlogIndexPage';
import { BlogDetailPage } from '@/pages/BlogDetailPage';
import { ContactPage } from '@/pages/ContactPage';
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage';
import { TermsAndConditionsPage } from '@/pages/TermsAndConditionsPage';
import { AdminPage } from '@/pages/AdminPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/services" element={<ServicesIndexPage />} />
      <Route path="/services/:slug" element={<ServiceDetailPage />} />
      <Route path="/portfolio" element={<PortfolioIndexPage />} />
      <Route path="/portfolio/:slug" element={<PortfolioDetailPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/website-maintenance" element={<WebsiteMaintenancePage />} />
      <Route path="/blog" element={<BlogIndexPage />} />
      <Route path="/blog/:slug" element={<BlogDetailPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/terms-and-conditions" element={<TermsAndConditionsPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
