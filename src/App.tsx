import { useEffect } from 'react';
import { RouterProvider, useRouter, Link } from './context/RouterContext';
import { ModuleRoute } from '../tools/platform/ModuleRoute';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';
import { ServicesView } from './views/ServicesView';
import { SeoAuditorLandingView } from './views/SeoAuditorLandingView';
import { ToolsDirectoryView } from './views/ToolsDirectoryView';
import { CategoriesDirectoryView } from './views/CategoriesDirectoryView';
import { CategoryView } from './views/CategoryView';
import { ToolView } from './views/ToolView';
import { GuidesDirectoryView } from './views/GuidesDirectoryView';
import { GuideArticleView } from './views/GuideArticleView';
import { AboutView } from './views/AboutView';
import { ContactView } from './views/ContactView';
import { PrivacyView } from './views/PrivacyView';
import { TermsView } from './views/TermsView';
import { CookiePolicyView } from './views/CookiePolicyView';
import { SitemapView } from './views/SitemapView';
import { AdminLoginView } from './views/AdminLoginView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { AdminToolsView } from './views/AdminToolsView';
import { AdminCategoriesView } from './views/AdminCategoriesView';
import { AdminAnalyticsView } from './views/AdminAnalyticsView';
import { AdminCommentsView } from './views/AdminCommentsView';
import { AdminRequestsView } from './views/AdminRequestsView';
import { AdminFavoritesView } from './views/AdminFavoritesView';
import { AdminSubscribersView } from './views/AdminSubscribersView';
import { AdminAdsView } from './views/AdminAdsView';
import { AdminSettingsView } from './views/AdminSettingsView';
import { AdminMathAIControlView } from './views/AdminMathAIControlView';
import { AdminSeoView } from './views/AdminSeoView';
import { AdminGuidesView } from './views/AdminGuidesView';
import { AdminPostEditorView } from './views/AdminPostEditorView';
import { AdminSiteHealthView } from './views/AdminSiteHealthView';
import { AdminFeaturesView } from './views/AdminFeaturesView';
import { RequestToolView } from './views/RequestToolView';
import { FavoritesView } from './views/FavoritesView';
import { getAdminLoginRoute } from './services/adminAuth';
import { useCategories } from './data/categories';
import { getToolBySlug } from './data/tools';
import { getGuideBySlug } from './data/guides';
import { SEOHelmet } from './components/SEOHelmet';
import { AdminRouteGuard } from './components/admin/AdminRouteGuard';
import { FloatingBackToTop } from './components/FloatingBackToTop';
import { AlertCircle, Home, Search } from 'lucide-react';

function AppContent() {
  const { currentPath, navigate } = useRouter();
  // Subscribe to the shared category registry so categories created or renamed
  // in Admin are routed correctly without requiring a hard-coded app update.
  const categories = useCategories();
  const isEmbedMode = typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('embed') === 'true';

  // Clean path segments
  const cleanPath = currentPath.split('?')[0].replace(/\/+$/, '') || '/';
  const segments = cleanPath.split('/').filter(Boolean);
  const adminLoginRoute = getAdminLoginRoute();

  // Router dispatcher
  const renderView = () => {
    // 0. Private Admin Authentication Routes
    if (cleanPath === adminLoginRoute || cleanPath === '/admin/login' || cleanPath === '/panel-access') {
      return <AdminLoginView />;
    }

    if (segments[0] === 'admin') {
      if (segments[1] === 'login') {
        return <AdminLoginView />;
      }

      const adminContent = (() => {
        if (segments[1] === 'tools') {
          return <AdminToolsView />;
        }
        if (segments[1] === 'categories') {
          return <AdminCategoriesView />;
        }
        if (segments[1] === 'guides' || segments[1] === 'blogs') {
          if (segments[2] === 'create' || segments[2] === 'new' || segments[2] === 'edit' || segments[2] === 'write') {
            return <AdminPostEditorView />;
          }
          return <AdminGuidesView />;
        }
        if (segments[1] === 'post-editor' || segments[1] === 'create-post' || segments[1] === 'write-post') {
          return <AdminPostEditorView />;
        }
        if (segments[1] === 'analytics') {
          return <AdminAnalyticsView />;
        }
        if (segments[1] === 'comments') {
          return <AdminCommentsView />;
        }
        if (segments[1] === 'requests') {
          return <AdminRequestsView />;
        }
        if (segments[1] === 'favorites') {
          return <AdminFavoritesView />;
        }
        if (segments[1] === 'subscribers') {
          return <AdminSubscribersView />;
        }
        if (segments[1] === 'ads') {
          return <AdminAdsView />;
        }
        if (segments[1] === 'seo') {
          return <AdminSeoView />;
        }
        if (segments[1] === 'features') {
          return <AdminFeaturesView />;
        }
        if (segments[1] === 'site-health' || segments[1] === 'website-health') {
          return <AdminSiteHealthView />;
        }
        if (segments[1] === 'math-ai') {
          return <AdminMathAIControlView />;
        }
        if (segments[1] === 'settings') {
          return <AdminSettingsView />;
        }
        return <AdminDashboardView />;
      })();

      return <AdminRouteGuard>{adminContent}</AdminRouteGuard>;
    }

    // 1. Root Homepage
    if (segments.length === 0) {
      return <HomeView />;
    }


    const firstSegment = segments[0];

    // Public services directory and individual service landing pages.
    if (firstSegment === 'services') {
      if (segments.length === 1) return <ServicesView />;
      if (segments.length === 2) return <ServicesView serviceSlug={segments[1]} />;
    }

    // Public product landing page; the interactive audit workspace stays on its private app route.
    if (firstSegment === 'website-seo-auditor' && segments.length === 1) {
      return <SeoAuditorLandingView />;
    }

    // First-party modular tools and SaaS applications use an isolated lazy-loaded route.
    if (firstSegment === 'apps' && segments.length === 2) {
      return <ModuleRoute moduleId={segments[1]} />;
    }

    // 2. Categories Directory
    if ((firstSegment === 'category' || firstSegment === 'categories') && segments.length === 1) {
      return <CategoriesDirectoryView />;
    }

    // Individual category pages use the canonical /category/<slug> route.
    if (firstSegment === 'category' && segments.length === 2) {
      const categorySlug = decodeURIComponent(segments[1]);
      const matched = categories.find((category) => category.slug === categorySlug || category.id === categorySlug);
      if (matched) return <CategoryView categorySlug={categorySlug} />;
    }

    // 3. Tools Directory
    if (firstSegment === 'tools' && segments.length === 1) {
      return <ToolsDirectoryView />;
    }

    // 3. Guides Hub & Guide Articles
    if (firstSegment === 'guides') {
      if (segments.length === 1) {
        return <GuidesDirectoryView />;
      }
      if (segments.length === 2) {
        return <GuideArticleView slug={segments[1]} />;
      }
    }

    // 4. Quality & Legal Pages
    if (firstSegment === 'favorites' && segments.length === 1) {
      return <FavoritesView />;
    }
    if (firstSegment === 'about' && segments.length === 1) {
      return <AboutView />;
    }
    if (firstSegment === 'contact' && segments.length === 1) {
      return <ContactView />;
    }
    if (firstSegment === 'request-a-tool' && segments.length === 1) {
      return <RequestToolView />;
    }
    if (firstSegment === 'privacy-policy' && segments.length === 1) {
      return <PrivacyView />;
    }
    if (firstSegment === 'terms' && segments.length === 1) {
      return <TermsView />;
    }
    if (firstSegment === 'cookie-policy' && segments.length === 1) {
      return <CookiePolicyView />;
    }
    if (firstSegment === 'sitemap' && segments.length === 1) {
      return <SitemapView />;
    }

    // 5. Category Pages: /calculators, /text-tools, /converters, etc.
    const matchedCategory = categories.find((category) => category.slug === firstSegment || category.id === firstSegment);
    if (matchedCategory && segments.length === 1) {
      return <CategoryView categorySlug={firstSegment} />;
    }

    // 6. Tool Pages: /tools/percentage-calculator, /calculators/percentage-calculator, etc.
    if (segments.length === 2) {
      const toolSlug = decodeURIComponent(segments[1]);
      return <ToolView toolSlug={toolSlug} />;
    }

    // 7. Direct tool access fallback (e.g., /percentage-calculator or custom tool slug)
    if (segments.length === 1) {
      const toolSlug = decodeURIComponent(firstSegment);
      return <ToolView toolSlug={toolSlug} />;
    }

    // 8. 404 Fallback
    return (
      <div className="py-16 text-center max-w-lg mx-auto">
        <SEOHelmet
          title="Page Not Found (404) | PRBSolver"
          description="The page you requested could not be found. Search our calculators and tools directory."
          canonicalPath="/404"
          noindex={true}
        />
        <div className="w-12 h-12 rounded-full bg-[#FFFBEB] text-[#F59E0B] flex items-center justify-center mx-auto mb-3 border border-[#F59E0B]/20">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-xl sm:text-2xl font-heading font-bold text-[#1E1035]">Page Not Found</h1>
        <p className="mt-1.5 text-xs sm:text-sm font-sans text-[#6D6582] leading-relaxed">
          We could not locate the utility, guide, or page at <code className="text-xs bg-[#FAF9FE] px-2 py-0.5 rounded border border-[#EDE9FE] text-[#1E1035]">{cleanPath}</code>.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#7C3AED] text-[#FFFFFF] rounded-xl text-xs font-heading font-semibold hover:bg-[#6D28D9] cursor-pointer transition-colors shadow-xs"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Return Home</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/tools')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFFFFF] border border-[#EDE9FE] text-[#1E1035] rounded-xl text-xs font-heading font-semibold hover:border-[#7C3AED] hover:text-[#7C3AED] cursor-pointer transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Tools Directory</span>
          </button>
        </div>
      </div>
    );
  };

  const isAdminView = segments[0] === 'admin';

  // Reveal public page sections as they enter the viewport. This is intentionally
  // global so new and existing public pages get the same motion without per-page work.
  useEffect(() => {
    if (isAdminView || isEmbedMode) return;

    const main = document.getElementById('main-content');
    if (!main || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const sections = Array.from(
      main.querySelectorAll<HTMLElement>('section, [data-scroll-reveal]'),
    );
    if (!sections.length) return;

    main.classList.add('prb-reveal-enabled');
    sections.forEach((section) => section.classList.add('prb-section-reveal'));

    if (!('IntersectionObserver' in window)) {
      sections.forEach((section) => section.classList.add('is-visible'));
      return () => main.classList.remove('prb-reveal-enabled');
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // Reveal while entering the viewport and hide again after leaving it,
          // so the effect is visible on every scroll down/up pass.
          entry.target.classList.toggle('is-visible', entry.isIntersecting);
        });
      },
      {
        threshold: 0.16,
        rootMargin: '0px 0px -48px 0px',
      },
    );

    sections.forEach((section) => observer.observe(section));

    // Also pick up sections rendered later by async page content.
    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          const addedSections = [
            ...(node.matches('section, [data-scroll-reveal]') ? [node] : []),
            ...Array.from(node.querySelectorAll<HTMLElement>('section, [data-scroll-reveal]')),
          ];
          addedSections.forEach((section) => {
            if (section.classList.contains('prb-section-reveal')) return;
            section.classList.add('prb-section-reveal');
            observer.observe(section);
          });
        });
      });
    });
    mutationObserver.observe(main, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      main.classList.remove('prb-reveal-enabled');
    };
  }, [currentPath, isAdminView, isEmbedMode]);

  if (isAdminView) {
    return (
      <div id="admin-shell-root" className="min-h-screen bg-[#FAF9FE] text-[#1E1035] antialiased">
        {renderView()}
      </div>
    );
  }

  const isHomeView = segments.length === 0;

  // Embed URLs render only the selected tool, without site navigation or footer.
  if (isEmbedMode) {
    return (
      <div id="embedded-tool-shell" className="min-h-screen w-full bg-white text-[#1E1035] antialiased">
        <main id="main-content" className="w-full min-w-0 p-0">
          {renderView()}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9FE] text-[#1E1035] antialiased">
      <Header />
      {isHomeView ? (
        <main id="main-content" className="flex-1 w-full">
          {renderView()}
        </main>
      ) : (
        <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          {renderView()}
        </main>
      )}
      <Footer />
      <FloatingBackToTop />
    </div>
  );
}

export default function App({ initialPath }: { initialPath?: string } = {}) {
  return (
    <ThemeProvider>
      <RouterProvider initialPath={initialPath}>
        <AppContent />
      </RouterProvider>
    </ThemeProvider>
  );
}
