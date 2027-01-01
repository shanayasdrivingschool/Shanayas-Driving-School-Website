import AvailabilityGuard from "@/components/navigation/AvailabilityGuard";
import NavigationState from "@/components/navigation/NavigationState";
import MobileActions from "@/components/navigation/MobileActions";
import PublicRedirect from "@/components/PublicRedirect";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import ScrollToTopButton from "./components/ScrollToTopButton";
import PageTransition from "./components/PageTransition";
import GlobalSectionReveal from "./components/GlobalSectionReveal";
import MarketingScripts, { MarketingPageReady } from "./components/MarketingScripts";
import SeoManager from "./components/SeoManager";
import { CartProvider } from "./components/cart/CartProvider";
import { AffiliateAuthProvider } from "./components/affiliate/AffiliateAuthProvider";
import { AdminAuthProvider } from "./components/admin/AdminAuthProvider";
import { SeoAuthProvider } from "./components/seo/SeoAuthProvider";
import ReferralTracker from "./components/affiliate/ReferralTracker";
import ErrorBoundary from "./components/ErrorBoundary";
const Index = lazy(() => import("./pages/Index"));
import ServerError from "./pages/ServerError";

/* Lazy like the routes it guards: it pulls in useAdminSession -> affiliateApi ->
   the Supabase client, which no public visitor needs. It only renders inside the
   /admin route element, which already sits under the Suspense boundary below. */
import { ADMIN_ROUTE_MODULES } from "@/lib/adminRouteModules";

const AdminRouteGuard = lazy(() => import("./components/admin/AdminRouteGuard"));
const SeoRouteGuard = lazy(() => import("./components/seo/SeoRouteGuard"));

const Courses = lazy(() => import("./pages/Courses"));
const CourseQuiz = lazy(() => import("./pages/CourseQuiz"));
const Packages = lazy(() => import("./pages/Packages"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const CheckoutPayment = lazy(() => import("./pages/CheckoutPayment"));
const CheckoutSecurePayment = lazy(() => import("./pages/CheckoutSecurePayment"));
const CheckoutSuccess = lazy(() => import("./pages/CheckoutSuccess"));
const PackageProductPage = lazy(() => import("./pages/PackageProductPage"));
const PaymentPlanOptions = lazy(() => import("./pages/PaymentPlanOptions"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const KnowledgeTestPractice = lazy(() => import("./pages/KnowledgeTestPractice"));
const KnowledgeTestGuide = lazy(() => import("./pages/KnowledgeTestGuide"));
const Policies = lazy(() => import("./pages/Policies"));
const PolicyDetail = lazy(() => import("./pages/PolicyDetail"));
const Careers = lazy(() => import("./pages/Careers"));
const RoadTestAssessment = lazy(() => import("./pages/RoadTestAssessment"));
const Partnerships = lazy(() => import("./pages/Partnerships"));
const MultilingualDrivingLessons = lazy(() => import("./pages/MultilingualDrivingLessons"));
const NativeLanguageLessons = lazy(() => import("./pages/NativeLanguageLessons"));
const LanguageDrivingLessons = lazy(() => import("./pages/LanguageDrivingLessons"));
const FreeTrial = lazy(() => import("./pages/FreeTrial"));
const Apply = lazy(() => import("./pages/Apply"));
const EmployeeApply = lazy(() => import("./pages/EmployeeApply"));
const HiringDashboard = lazy(() => import("./pages/HiringDashboard"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const AuthorProfile = lazy(() => import("./pages/AuthorProfile"));
const SearchPage = lazy(() => import("./pages/Search"));
const Faq = lazy(() => import("./pages/Faq"));
const BranchLandingPage = lazy(() => import("./pages/BranchLandingPage"));
const SeoLandingPage = lazy(() => import("./pages/SeoLandingPage"));
const BeginnerDrivingLessons = lazy(() => import("./pages/BeginnerDrivingLessons"));
const PaidLandingPage = lazy(() => import("./pages/PaidLandingPage"));
const CourseProductPage = lazy(() => import("./pages/CourseProductPage"));
const ExtraProductPage = lazy(() => import("./pages/ExtraProductPage"));
const AffiliateSignup = lazy(() => import("./pages/AffiliateSignup"));
const AffiliateLogin = lazy(() => import("./pages/AffiliateLogin"));
const AffiliateDashboard = lazy(() => import("./pages/AffiliateDashboard"));
const ReferralTerms = lazy(() => import("./pages/ReferralTerms"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const SeoLogin = lazy(() => import("./pages/SeoLogin"));
const AdminSeo = lazy(() => import("./pages/AdminSeo"));
const SeoPageEditor = lazy(() => import("./pages/SeoPageEditor"));
const SeoBlogs = lazy(() => import("./pages/SeoBlogs"));
const BookCallback = lazy(() => import("@/pages/BookCallback"));
const AdminCallbacks = lazy(ADMIN_ROUTE_MODULES["/admin/callbacks"]);
const AdminDashboard = lazy(ADMIN_ROUTE_MODULES["/admin/dashboard"]);
const AdminInvoices = lazy(ADMIN_ROUTE_MODULES["/admin/invoices"]);
const AdminCourses = lazy(ADMIN_ROUTE_MODULES["/admin/courses"]);
const AdminKnowledgeTestQuestions = lazy(ADMIN_ROUTE_MODULES["/admin/knowledge-test"]);
const AdminLeads = lazy(ADMIN_ROUTE_MODULES["/admin/leads"]);
const AdminCoupons = lazy(ADMIN_ROUTE_MODULES["/admin/coupons"]);
const AdminGiftVouchers = lazy(ADMIN_ROUTE_MODULES["/admin/gift-vouchers"]);
const GiftCard = lazy(() => import("@/pages/GiftCard"));
const AdminAffiliates = lazy(ADMIN_ROUTE_MODULES["/admin/affiliates"]);
const AdminReferrals = lazy(ADMIN_ROUTE_MODULES["/admin/referrals"]);
const AdminOrders = lazy(ADMIN_ROUTE_MODULES["/admin/orders"]);
const AdminCommissions = lazy(ADMIN_ROUTE_MODULES["/admin/commissions"]);
const AdminPayouts = lazy(ADMIN_ROUTE_MODULES["/admin/payouts"]);
const AdminRateLimits = lazy(ADMIN_ROUTE_MODULES["/admin/rate-limits"]);
const ReferralRedirect = lazy(() => import("./pages/ReferralRedirect"));
const BadRequest = lazy(() => import("./pages/BadRequest"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const Forbidden = lazy(() => import("./pages/Forbidden"));
const NotFound = lazy(() => import("./pages/NotFound"));

const BlogSeoManager = lazy(() => import("./components/BlogSeoManager"));

// Only blog routes need the article catalogue and its live data query.
const RouteSeoManager = () => {
  const { pathname } = useLocation();
  return /^\/blog(?:\/|$)/.test(pathname)
    ? <Suspense fallback={null}><BlogSeoManager /></Suspense>
    : <SeoManager />;
};

const queryClient = new QueryClient();

const ParkingSimulator = lazy(() => import("./pages/ParkingSimulator"));

const App = () => (
  <QueryClientProvider client={queryClient}>
    <CartProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ScrollToTop />
        <NavigationState />
        <MobileActions />
        <RouteSeoManager />
        <MarketingScripts />
        <ReferralTracker />
        <GlobalSectionReveal />
        <ScrollToTopButton />
        <PageTransition>
          <div className="site-page-scale">
            <ErrorBoundary>
            <Suspense fallback={null}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/parking-simulator" element={<ParkingSimulator />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/driving-lessons" element={<SeoLandingPage pageId="driving-lessons" />} />
                <Route path="/driving-lessons-langford" element={<PublicRedirect to="/locations/langford/" />} />
                <Route path="/locations/langford" element={<BranchLandingPage branchId="langford" />} />
                <Route path="/locations/victoria-james-bay" element={<BranchLandingPage branchId="victoria-james-bay" />} />
                <Route path="/driving-lessons-sidney" element={<SeoLandingPage pageId="driving-lessons-sidney" />} />
                <Route path="/driving-lessons-metchosin" element={<SeoLandingPage pageId="driving-lessons-metchosin" />} />
                <Route path="/driving-lessons-sooke" element={<SeoLandingPage pageId="driving-lessons-sooke" />} />
                <Route path="/driving-lessons-duncan" element={<SeoLandingPage pageId="driving-lessons-duncan" />} />
                <Route path="/driving-lessons-salt-spring" element={<SeoLandingPage pageId="driving-lessons-salt-spring" />} />
                <Route path="/driving-lessons-esquimalt" element={<SeoLandingPage pageId="driving-lessons-esquimalt" />} />
                <Route path="/driving-lessons-oak-bay" element={<SeoLandingPage pageId="driving-lessons-oak-bay" />} />
                <Route path="/driving-lessons-colwood" element={<SeoLandingPage pageId="driving-lessons-colwood" />} />
                <Route path="/driving-lessons-saanich" element={<SeoLandingPage pageId="driving-lessons-saanich" />} />
                <Route path="/driving-lessons-view-royal" element={<SeoLandingPage pageId="driving-lessons-view-royal" />} />
                <Route path="/beginner-driving-lessons-victoria" element={<BeginnerDrivingLessons />} />
                <Route path="/lp/driving-lessons-victoria" element={<PaidLandingPage pageId="victoria" />} />
                <Route path="/lp/driving-school-near-me" element={<PaidLandingPage pageId="near-me" />} />
                <Route path="/lp/driving-lesson-prices" element={<PaidLandingPage pageId="pricing" />} />
                <Route path="/lp/icbc-road-test-preparation" element={<PaidLandingPage pageId="road-test" />} />
                <Route path="/lp/beginner-driving-lessons" element={<PaidLandingPage pageId="beginner" />} />
                <Route path="/lp/nervous-driver-lessons" element={<PaidLandingPage pageId="confidence" />} />
                <Route path="/lp/icbc-driving-lessons" element={<PaidLandingPage pageId="icbc" />} />
                <Route path="/lp/road-test-confidence" element={<PaidLandingPage pageId="road-test-confidence" />} />
                <Route path="/nervous-driver-lessons-victoria" element={<SeoLandingPage pageId="nervous-driver-lessons-victoria" />} />
                <Route path="/driving-lesson-discounts-victoria" element={<SeoLandingPage pageId="driving-lesson-discounts-victoria" />} />
                <Route path="/driving-lesson-progress-victoria" element={<SeoLandingPage pageId="driving-lesson-progress-victoria" />} />
                <Route path="/road-test-readiness-victoria" element={<SeoLandingPage pageId="road-test-readiness-victoria" />} />
                <Route path="/road-test-prep" element={<SeoLandingPage pageId="road-test-prep" />} />
                <Route path="/road-test-prep-victoria" element={<SeoLandingPage pageId="road-test-prep-victoria" />} />
                <Route path="/mock-road-test-victoria" element={<SeoLandingPage pageId="mock-road-test-victoria" />} />
                <Route path="/road-test-vehicle" element={<SeoLandingPage pageId="road-test-vehicle" />} />
                <Route path="/intensive-driving-course" element={<SeoLandingPage pageId="intensive-driving-course" />} />
                <Route path="/pricing" element={<SeoLandingPage pageId="pricing" />} />
                <Route path="/faq" element={<Faq />} />
                <Route path="/icbc-approved-driving-school" element={<SeoLandingPage pageId="icbc-approved-driving-school" />} />
                <Route path="/bc-graduated-licensing-program" element={<SeoLandingPage pageId="bc-graduated-licensing-program" />} />
                <Route path="/driving-instructor-victoria" element={<SeoLandingPage pageId="driving-instructor-victoria" />} />
                <Route path="/driver-education-training" element={<SeoLandingPage pageId="driver-education-training" />} />
                <Route path="/courses/:slug" element={<AvailabilityGuard><CourseProductPage /></AvailabilityGuard>} />
                <Route path="/extras/:slug" element={<AvailabilityGuard><ExtraProductPage /></AvailabilityGuard>} />
                <Route path="/course-quiz" element={<CourseQuiz />} />
                <Route path="/packages" element={<Packages />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/giftcard" element={<GiftCard />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/checkout/information" element={<CheckoutPayment />} />
                <Route path="/checkout/payment" element={<CheckoutSecurePayment />} />
                <Route path="/checkout/success" element={<CheckoutSuccess />} />
                <Route path="/payment-plan-options" element={<PaymentPlanOptions />} />
                <Route path="/packages/:slug" element={<AvailabilityGuard><PackageProductPage /></AvailabilityGuard>} />
                <Route path="/about" element={<About />} />
                <Route path="/book-callback" element={<BookCallback />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/newcomers-guide" element={<PublicRedirect to="/blog/newcomers-guide-bc/" />} />
                <Route path="/knowledge-test-practice" element={<KnowledgeTestPractice />} />
                <Route path="/knowledge-test-guide" element={<KnowledgeTestGuide />} />
                <Route path="/policies" element={<Policies />} />
                <Route path="/policies/:policyId" element={<PolicyDetail />} />
                <Route path="/careers" element={<Careers />} />
                <Route path="/lp/road-test-assessment" element={<RoadTestAssessment />} />
                <Route path="/partnerships" element={<Partnerships />} />
                <Route path="/multilingual-driving-lessons" element={<MultilingualDrivingLessons />} />
                <Route path="/multilingual-driving-lessons/:language/:locale" element={<NativeLanguageLessons />} />
                <Route path="/multilingual-driving-lessons/:language" element={<LanguageDrivingLessons />} />
                <Route path="/free-trial" element={<FreeTrial />} />
                <Route path="/apply" element={<Apply />} />
                <Route path="/thank-you" element={<Apply />} />
                <Route path="/careers/apply" element={<EmployeeApply />} />
                <Route path="/careers/dashboard" element={<HiringDashboard />} />
                <Route path="/blog" element={<Blog />} />
                <Route
                  path="/blog/how-to-pass-driving-test-victoria-bc"
                  element={<PublicRedirect to="/blog/pass-road-test/" />}
                />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/authors/:slug" element={<AuthorProfile />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/affiliate/signup" element={<AffiliateSignup />} />
                <Route path="/affiliate/terms-and-conditions" element={<ReferralTerms />} />
                <Route path="/affiliate/login" element={<AffiliateLogin />} />
                <Route path="/affiliate/dashboard" element={<AffiliateAuthProvider><AffiliateDashboard /></AffiliateAuthProvider>} />
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/login" element={<AdminAuthProvider><AdminLogin /></AdminAuthProvider>} />
                <Route path="/seo/login" element={<SeoAuthProvider><SeoLogin /></SeoAuthProvider>} />
                {import.meta.env.DEV ? (
                  <Route path="/seo/blogs-preview" element={<SeoAuthProvider><SeoBlogs previewMode /></SeoAuthProvider>} />
                ) : null}
                <Route element={<AdminAuthProvider><AdminRouteGuard /></AdminAuthProvider>}>
                  <Route path="/admin/callbacks" element={<AdminCallbacks />} />
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/invoices" element={<AdminInvoices />} />
                  <Route path="/admin/courses" element={<AdminCourses />} />
                  <Route path="/admin/knowledge-test" element={<AdminKnowledgeTestQuestions />} />
                  <Route path="/admin/leads" element={<AdminLeads />} />
                  <Route path="/admin/coupons" element={<AdminCoupons />} />
                  <Route path="/admin/gift-vouchers" element={<AdminGiftVouchers />} />
                  <Route path="/admin/affiliates" element={<AdminAffiliates />} />
                  <Route path="/admin/referrals" element={<AdminReferrals />} />
                  <Route path="/admin/orders" element={<AdminOrders />} />
                  <Route path="/admin/commissions" element={<AdminCommissions />} />
                  <Route path="/admin/payouts" element={<AdminPayouts />} />
                  <Route path="/admin/rate-limits" element={<AdminRateLimits />} />
                </Route>
                <Route element={<SeoAuthProvider><SeoRouteGuard /></SeoAuthProvider>}>
                  <Route path="/seo/dashboard" element={<Navigate to="/admin/seo" replace />} />
                  <Route path="/admin/seo" element={<AdminSeo />} />
                  <Route path="/admin/seo/pages/:id/edit" element={<SeoPageEditor />} />
                  <Route path="/seo/blogs" element={<SeoBlogs />} />
                </Route>
                <Route path="/ref/:affiliateCode" element={<ReferralRedirect />} />
                <Route path="/400" element={<BadRequest />} />
                <Route path="/bad-request" element={<BadRequest />} />
                <Route path="/401" element={<Unauthorized />} />
                <Route path="/unauthorized" element={<Unauthorized />} />
                <Route path="/403" element={<Forbidden />} />
                <Route path="/forbidden" element={<Forbidden />} />
                <Route path="/500" element={<ServerError />} />
                <Route path="/server-error" element={<ServerError />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <MarketingPageReady />
            </Suspense>
            </ErrorBoundary>
          </div>
        </PageTransition>
      </TooltipProvider>
    </CartProvider>
  </QueryClientProvider>
);

export default App;
