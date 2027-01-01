# Website flow diagrams

Inspected January 2, 2027. These diagrams describe the current local implementation, including the navigation improvements. The earlier routing-only release is recorded separately; the new navigation overhaul is implemented locally and is not deployed. Solid arrows show navigation or application steps; dotted arrows show associated records, staff follow-up or publishing work rather than automatic browser redirects. Route families group pages sharing a template. Shared header/footer links are not repeated on every page.

## Whole-site overview

```mermaid
flowchart TD
  ENTRY["Visitors: search, ads, direct links and referrals"] --> HOME["Home / and shared navigation"]
  ENTRY --> LAND["Service, location and advertising pages"]
  ENTRY --> BLOG["Blog /blog and articles /blog/:slug"]
  ENTRY --> REF["Referral link /ref/:affiliateCode"]
  HOME --> LAND
  HOME --> COURSES["Courses /courses"]
  HOME --> PACKAGES["Packages /packages"]
  HOME --> QUIZ["Course quiz /course-quiz"]
  HOME --> INFO["About, FAQ, policies and learning resources"]
  HOME --> SEARCH["Site search /search"]
  SEARCH --> FOUND["Matching public page or article"]
  BLOG --> AUTHOR["Author profiles /authors/:slug"]
  BLOG --> COURSES
  INFO --> COURSES

  subgraph BUY["Choose and purchase"]
    COURSES --> COURSE["Course configuration /courses/:slug"]
    PACKAGES --> PACKAGE["Package configuration /packages/:slug"]
    PACKAGES --> BUILDER["Custom package builder /packages#custom-package-builder"]
    BUILDER --> DETAILS["Existing course-details dialog"]
    DETAILS --> BUILDER
    QUIZ --> COURSE
    LAND --> COURSE
    LAND --> PACKAGE
    COURSE -->|"Buy now"| CHECKOUT["Single-page checkout /checkout"]
    PACKAGE -->|"Proceed to checkout"| CHECKOUT
    BUILDER -->|"Put selected courses in cart and continue"| CHECKOUT
    COURSE -->|"Add to cart"| CART["Cart /cart"]
    PACKAGE -->|"Add to cart"| CART
    EXTRA["Extras /extras/:slug"] --> CART
    CART --> CHECKOUT
    CART -->|"Edit selection"| EDIT["Original product with saved configuration"]
    CHECKOUT -->|"Edit selection"| EDIT
    EDIT -->|"Save: opened from checkout"| CHECKOUT
    EDIT -->|"Save: opened from cart"| CART
    CHECKOUT --> ORDER["Validate details and prepare order/payment"]
    ORDER --> PAY["Stripe payment or fully covered gift voucher"]
    PAY --> RESULT["Payment result /checkout/success"]
    RESULT -->|"Needs attention"| CHECKOUT
    RESULT -->|"Processing"| PENDING["Processing status"]
    RESULT -->|"Succeeded"| CONFIRMED["Payment confirmation and booking reference"]
    GIFT["Gift voucher /giftcard"] -->|"Package voucher"| CHECKOUT
    GIFT -->|"Credit voucher: choose items"| PACKAGES
    INVOICE["Private invoice payment link"] --> CHECKOUT
  end

  subgraph ENQUIRIES["Request help, a trial or an assessment"]
    HOME --> TRIAL["Free trial /free-trial"]
    HOME --> CONTACT["Contact /contact or existing page enquiry section"]
    LAND --> CONTACT
    LAND --> CALLBACK["Existing callback form or dialog"]
    TRIAL --> FORM["Complete and submit request"]
    TRIAL --> CALLBACK
    CONTACT --> FORM
    CALLBACK --> FORM
    LANG["Multilingual hub, language and translated pages"] --> FORM
    PARTNER["Partnerships /partnerships"] --> FORM
    SEASONAL["Standalone seasonal page /christmas/"] --> FORM
    REF --> ASSESS["Full student assessment /apply"]
    ASSESS --> FORM
    FORM --> SAVE{"Request saved?"}
    SAVE -->|"No"| RETRY["Show error; retry or call"]
    RETRY --> FORM
    SAVE -->|"Yes: assessment"| THANKS["/thank-you"]
    SAVE -->|"Yes: other forms"| ACK["In-page request confirmation"]
    ACK -.-> TEAM["School follows up and confirms arrangements"]
    THANKS -.-> TEAM
    CONFIRMED -.-> TEAM
  end

  HOME --> LANG
  HOME --> PARTNER
  HOME --> CAREERS["Careers /careers"]
  CAREERS --> APPLYJOB["Job application /careers/apply"]
  APPLYJOB --> JOBACK["In-page application confirmation"]
  JOBACK -.-> HIRING["Hiring dashboard /careers/dashboard"]

  subgraph PORTALS["Account and staff workspaces"]
    AFFSIGN["Affiliate signup /affiliate/signup"] --> AFFLOGIN["Affiliate login /affiliate/login"]
    AFFLOGIN --> AFFDASH["Affiliate dashboard /affiliate/dashboard"]
    AFFDASH -->|"Share referral link"| REF
    ADMINLOGIN["Admin login /admin/login"] --> ADMINGATE{"Admin access?"}
    ADMINGATE -->|"Yes"| ADMIN["Admin dashboard and management pages"]
    ADMINGATE -->|"No"| ADMINLOGIN
    SEOLOGIN["SEO login /seo/login"] --> SEOGATE{"SEO access?"}
    SEOGATE -->|"Yes"| SEO["SEO overview /admin/seo"]
    SEOGATE -->|"No"| SEOLOGIN
    SEO --> PAGESEO["Page metadata editor"]
    SEO --> BLOGEDIT["Blog manager /seo/blogs"]
    SEO --> SETTINGS["SEO defaults and knowledge graph settings"]
  end

  SAVE -.->|"Saved enquiries"| ADMIN
  CONFIRMED -.->|"Order/payment records"| ADMIN
  ADMIN -.->|"Invoice administration"| INVOICE
  ADMIN -.->|"Gift voucher administration"| GIFT
  BLOGEDIT -.->|"Publish through CMS"| BLOG
  PAGESEO -.-> DEPLOY["Publish metadata, then rebuild and deploy"]
  DEPLOY -.-> LAND
```

The enquiry confirmation acknowledges a request; it does not assign a lesson time automatically. Payment completion and staff scheduling are separate steps. The overview groups the normal affiliate login path; signup can also establish a session and open the dashboard directly.

## Public content and service routing

```mermaid
flowchart LR
  NAV["Public navigation / direct entry"] --> SERVICE["General lessons and priced service areas"]
  SERVICE --> DIRECTORY["/courses with area retained"]
  NAV --> BRANCH["/locations/langford and /locations/victoria-james-bay"]
  BRANCH --> DIRECTORY["/courses with area retained"]
  DIRECTORY --> PRODUCT["Matching /courses/:slug"]
  BRANCH --> BRANCHFORM["Existing branch request form"]
  NAV --> UNPRICED["Saanich, View Royal, Esquimalt and Oak Bay pages"]
  UNPRICED --> ENQUIRY["Existing enquiry section with area/context"]
  NAV --> PREP["Road-test preparation pages"]
  PREP --> PREPCOURSE["/courses/road-test-prep-course"]
  NAV --> MOCK["/mock-road-test-victoria"]
  MOCK --> MOCKCOURSE["/courses/mock-test-evaluation"]
  NAV --> CAR["/road-test-vehicle"]
  CAR --> AVAILABILITY["#car-availability: existing lead infrastructure"]
  AVAILABILITY --> STAFF["Staff confirms vehicle availability; no automatic reservation"]
  NAV --> INTENSIVE["/intensive-driving-course"]
  INTENSIVE --> BEGINNER["/courses/beginner-driving-course"]
  NAV --> PRICING["/pricing"]
  PRICING --> PACKAGES["/packages"]
  NAV --> SUPPORT["Discount, progress and readiness pages"]
  SUPPORT --> ENQUIRY
  NAV --> ADS["Eight advertising pages and beginner landing page"]
  ADS --> PRODUCT
  ADS --> CALLBACK["Existing consultation / callback form"]
  NAV --> OFFER["Homepage mock-test promotion"]
  OFFER --> OFFERFORM["/contact with mock-test promotion context"]
  NAV --> RENTALOFFER["Homepage rental promotion"]
  RENTALOFFER --> RENTALFORM["/road-test-vehicle?enquiry=rental-promotion#car-availability"]
  NAV --> TRIAL["Homepage free-trial offer"]
  TRIAL --> TRIALFORM["/free-trial/#trial-booking-title"]
  NAV --> POLICY["/policies and /policies/:policyId"]
  POLICY -->|"General booking action"| DIRECTORY
  POLICY -->|"Mock-test promotion booking action"| OFFERFORM
  POLICY -->|"Rental promotion booking action"| RENTALFORM
  NAV --> PLAN["/payment-plan-options"]
  PLAN --> PACKAGES
  PLAN --> POLICY
  PLAN --> OFFERFORM2["/contact"]
  NAV --> BLOG["/blog"]
  BLOG --> ARTICLE["/blog/:slug"]
  ARTICLE --> AUTHOR["/authors/:slug"]
  ARTICLE --> LINKS["Article-specific internal links and shared booking navigation"]
  NAV --> GUIDE["/knowledge-test-guide"]
  GUIDE --> PRACTICE["/knowledge-test-practice"]
  GUIDE --> OFFICIAL["External official resources"]
  PRACTICE --> OFFICIAL
  PRACTICE --> KNOWLEDGE["/courses/knowledge-test-prep-course"]
  GUIDE --> KNOWLEDGE
  NAV --> SIM["/parking-simulator"]
  SIM --> GAME["Game selection, play and return to menu"]
  NAV --> LANG["/multilingual-driving-lessons"]
  LANG --> LANGUAGE["/:language"]
  LANGUAGE --> TRANSLATED["/:language/:locale"]
  LANG --> LANGFORM["Language enquiry form"]
  LANGUAGE --> LANGFORM
  TRANSLATED --> LANGFORM
```

The eight advertising routes are listed individually in the route inventory below. Article links vary with article content; this map does not imply every article already has a bespoke offer. The standalone `/christmas/` page has its own enquiry flow; its presence in this inventory does not verify that its advertised offer is currently valid.

## Checkout, editing, gifts and payment recovery

```mermaid
flowchart TD
  SELECT["Choose product, area, duration, quantity and applicable add-ons"] --> DECIDE{"Purchase action"}
  DECIDE -->|"Buy now / Proceed to checkout"| CHECKOUT["/checkout with selected product"]
  DECIDE -->|"Add to cart"| CART["/cart"]
  CART -->|"Continue"| CHECKOUT
  BUILDER["Review custom package builder plan"] --> BUILDCART["Save selected courses to cart"]
  BUILDCART --> CHECKOUT
  CART -->|"Edit selection"| EDIT["Product URL with saved configuration"]
  CHECKOUT -->|"Edit selection"| EDIT
  EDIT --> SAVEEDIT["Save changes; replace original cart line"]
  SAVEEDIT -->|"Opened from cart"| CART
  SAVEEDIT -->|"Opened from checkout"| CHECKOUT
  CART -->|"Empty cart"| BROWSE["Browse courses or packages"]
  CHECKOUT -->|"Missing items / invalid selection"| RECOVERY["Displayed recovery and browsing actions"]
  OLD["/checkout/information or /checkout/payment"] -->|"Preserve query parameters"| CHECKOUT
  INVOICE["Private invoice link"] --> VERIFYINVOICE{"Invoice lookup"}
  VERIFYINVOICE -->|"Available"| CHECKOUT
  VERIFYINVOICE -->|"Invalid, expired or already paid"| INVOICEERROR["Show invoice status or request a new link"]
  GIFTCODE["/giftcard: look up voucher"] --> GIFTVALID{"Voucher usable?"}
  GIFTVALID -->|"No"| GIFTSTATUS["Show status / contact school"]
  GIFTVALID -->|"Package voucher"| CHECKOUT
  GIFTVALID -->|"Credit voucher"| BROWSE
  BROWSE --> SELECT
  CHECKOUT --> DETAILS["Customer and billing details; policy acknowledgement"]
  DETAILS --> TOTAL["Review items, eligible discounts / gift credit, tax and total"]
  TOTAL --> PREPARE["Submit order and prepare server payment session"]
  PREPARE -->|"Validation or preparation error"| FIX["Show error and allow correction / retry"]
  FIX --> CHECKOUT
  PREPARE --> METHOD{"Payment session"}
  METHOD -->|"Fully covered by voucher"| REDEEM["Complete voucher redemption"]
  METHOD -->|"Amount payable"| STRIPE["Stripe form and any required authentication"]
  STRIPE -->|"Immediate form/payment error"| FIX
  STRIPE --> RESULT["/checkout/success"]
  REDEEM --> RESULT
  RESULT --> STATE{"Displayed payment state"}
  STATE -->|"Succeeded"| COMPLETE["Confirmation, reference and next steps"]
  STATE -->|"Processing"| PROCESS["Processing message"]
  STATE -->|"Failed / needs attention"| RETRY["Return to checkout or contact school"]
  RETRY --> CHECKOUT
  COMPLETE -.-> STAFF["School confirms booking arrangements"]
```

This is a source-level control-flow map, not a new payment audit or proof of webhook reconciliation. The result component uses the returned status and retrieves Stripe intent state when a client secret is available. Existing instalment-related result states are represented by the same result flow; this diagram does not promise that every product offers an instalment option.

## Enquiries, recruitment and referral accounts

```mermaid
flowchart TD
  CONTACT["Contact page / existing page enquiry"] --> FORM["Form fields and relevant service context"]
  TRIAL["Free-trial request"] --> FORM
  CALLBACK["Ad-page / trial / assessment callback"] --> FORM
  BRANCH["Branch booking request"] --> FORM
  LANGUAGE["Language support enquiry"] --> FORM
  PARTNER["Partnership enquiry"] --> FORM
  CHRISTMAS["Seasonal enquiry"] --> FORM
  ASSESS["/apply student assessment"] --> FORM
  FORM --> SUBMIT["User submits; validation and configured anti-spam checks"]
  SUBMIT --> API["Lead submission service"]
  API --> OUTCOME{"Save outcome"}
  OUTCOME -->|"Failure"| ERROR["Error state; correction / retry"]
  ERROR --> FORM
  OUTCOME -->|"Success: assessment"| THANKS["/thank-you"]
  OUTCOME -->|"Success: other requests"| ACK["In-page confirmation"]
  API -.-> LEADS["Lead records / admin review"]
  ACK -.-> FOLLOWUP["School responds; confirms availability and arrangements"]
  THANKS -.-> FOLLOWUP

  CAREERS["/careers"] --> JOB["/careers/apply"]
  JOB --> JOBSAVE["Employee lead submission"]
  JOBSAVE --> JOBTHANKS["In-page application confirmation"]
  JOBSAVE -.-> HIRING["/careers/dashboard: application list and filters"]

  TERMS["/affiliate/terms-and-conditions"] --- SIGNUP["/affiliate/signup"]
  SIGNUP --> SESSION{"Session available after registration?"}
  SESSION -->|"No"| LOGIN["/affiliate/login"]
  SESSION -->|"Yes"| DASH["/affiliate/dashboard"]
  LOGIN --> DASH
  DASH --> SHARE["Copy/share referral link"]
  SHARE --> REF["/ref/:affiliateCode"]
  REF --> REFERRED["/apply?ref=affiliateCode"]
  REFERRED --> ASSESS
  REVIEW["Admin affiliate review"] -.-> STATUS["Affiliate approval / account status"]
  STATUS -.-> DASH
  PURCHASE["Qualifying credited purchases"] -.-> EARN["Referral earnings and payout records"]
  EARN -.-> DASH
```

Marketing-email consent is a separate optional choice on the applicable forms. Opening a form or clicking a contact link is not a saved lead. The hiring route is currently declared outside the admin route guard, and its component shows labelled demo records when loading fails; no protected hiring-login transition is invented here. Backend access enforcement was not audited for this documentation task.

## Admin and SEO workspaces

```mermaid
flowchart LR
  ADMINROOT["/admin"] --> DASH["/admin/dashboard"]
  ACCESS["Requested admin page"] --> AUTH{"Signed in with admin access?"}
  AUTH -->|"No"| LOGIN["/admin/login"]
  LOGIN --> AUTH
  AUTH -->|"Yes"| MENU["Admin navigation"]
  MENU --> DASH
  MENU --> LEADS["/admin/leads"]
  MENU --> ORDERS["/admin/orders"]
  MENU --> INVOICES["/admin/invoices"]
  MENU --> COURSES["/admin/courses"]
  MENU --> QUESTIONS["/admin/knowledge-test"]
  MENU --> COUPONS["/admin/coupons"]
  MENU --> GIFTS["/admin/gift-vouchers"]
  MENU --> AFFILIATES["/admin/affiliates"]
  MENU --> REFERRALS["/admin/referrals"]
  MENU --> COMMISSIONS["/admin/commissions"]
  MENU --> PAYOUTS["/admin/payouts"]
  MENU --> LIMITS["/admin/rate-limits"]

  SEOACCESS["Requested SEO workspace"] --> SEOAUTH{"Signed in with SEO access?"}
  SEOAUTH -->|"No"| SEOLOGIN["/seo/login"]
  SEOLOGIN --> SEOAUTH
  SEOAUTH -->|"Yes"| SEO["/admin/seo"]
  SEOALIAS["/seo/dashboard"] --> SEO
  SEO --> INVENTORY["Sync page inventory / capture rendered content"]
  INVENTORY --> ANALYSE["Run content analysis"]
  ANALYSE --> HEALTH["SEO and readability health categories"]
  HEALTH --> FILTER["Click category / apply audit filters"]
  FILTER --> ROWS["Matching pages and blogs"]
  ROWS --> BULK["Bulk metadata edits and save"]
  ROWS --> PAGE["/admin/seo/pages/:id/edit"]
  ROWS --> BLOGS["/seo/blogs"]
  PAGE --> PANEL["Keyphrase, content guidance, previews and metadata"]
  BLOGS --> BLOGEDITOR["Blog content editor and SEO panel"]
  PANEL --> DRAFT["Save metadata draft"]
  PANEL --> PUBLISH["Publish page metadata to API"]
  PUBLISH -.-> BUILD["Rebuild and deploy static website"]
  BLOGEDITOR --> BLOGDRAFT["Save blog draft"]
  BLOGEDITOR --> BLOGPUBLISH["Publish blog through CMS"]
  BLOGPUBLISH -.-> PUBLIC["Public blog data"]
  BLOGPUBLISH -.-> BUILD
  SEO --> SETTINGS["Global SEO defaults and knowledge graph"]
```

Saving a draft, publishing to the API and deploying static output are different operations. Code-authored page body changes remain in source files; the page SEO editor edits metadata. Inventory and analysis require their configured backend tables and services.

## Redirects, errors and crawler entry points

```mermaid
flowchart LR
  LANGFORD["/driving-lessons-langford"] --> BRANCH["/locations/langford/"]
  NEWCOMER["/newcomers-guide"] --> ARTICLE["/blog/newcomers-guide-bc/"]
  OLDARTICLE["/blog/how-to-pass-driving-test-victoria-bc"] --> NEWARTICLE["/blog/pass-road-test/"]
  OLDINFO["/checkout/information"] --> CHECKOUT["/checkout with query preserved"]
  OLDPAY["/checkout/payment"] --> CHECKOUT
  ADMIN["/admin"] --> DASH["/admin/dashboard through access guard"]
  OLDSEO["/seo/dashboard"] --> SEO["/admin/seo through SEO guard"]
  UNKNOWN["Unmatched route or missing dynamic content"] --> NOTFOUND["Not-found screen"]
  ERRORS["Explicit error routes"] --> BAD["400 / bad-request"]
  ERRORS --> UNAUTH["401 / unauthorized"]
  ERRORS --> FORBIDDEN["403 / forbidden"]
  ERRORS --> SERVER["500 / server-error"]
  CRASH["Caught application render error"] --> BOUNDARY["Error boundary / server-error UI"]
  ROBOTS["/robots.txt"] --> SITEMAP["/sitemap.xml"]
  SITEMAP --> URLS["Listed public URLs"]
```

The three `PublicRedirect` aliases preserve search parameters and anchors. Checkout compatibility aliases preserve query parameters. Error-page names describe route screens and do not alone establish the HTTP status returned by the hosting server. `/seo/blogs-preview` is development-only.

## Route inventory

Generated from the route declarations in `src/App.tsx`; dynamic families such as `:slug` represent all supported catalogue entries, not one page. The standalone seasonal page and crawler files are listed separately. This inventory records route existence, not a claim that every route is exposed in the main menu.

| Route | Screen / destination | Access wrapper |
|---|---|---|
| `/` | Index | Public / component-controlled |
| `/parking-simulator` | ParkingSimulator | Public / component-controlled |
| `/courses` | Courses | Public / component-controlled |
| `/driving-lessons` | SeoLandingPage | Public / component-controlled |
| `/driving-lessons-langford` | Redirect → /locations/langford/ | Public / component-controlled |
| `/locations/langford` | BranchLandingPage | Public / component-controlled |
| `/locations/victoria-james-bay` | BranchLandingPage | Public / component-controlled |
| `/driving-lessons-sidney` | SeoLandingPage | Public / component-controlled |
| `/driving-lessons-metchosin` | SeoLandingPage | Public / component-controlled |
| `/driving-lessons-sooke` | SeoLandingPage | Public / component-controlled |
| `/driving-lessons-duncan` | SeoLandingPage | Public / component-controlled |
| `/driving-lessons-salt-spring` | SeoLandingPage | Public / component-controlled |
| `/driving-lessons-esquimalt` | SeoLandingPage | Public / component-controlled |
| `/driving-lessons-oak-bay` | SeoLandingPage | Public / component-controlled |
| `/driving-lessons-colwood` | SeoLandingPage | Public / component-controlled |
| `/driving-lessons-saanich` | SeoLandingPage | Public / component-controlled |
| `/driving-lessons-view-royal` | SeoLandingPage | Public / component-controlled |
| `/beginner-driving-lessons-victoria` | BeginnerDrivingLessons | Public / component-controlled |
| `/lp/driving-lessons-victoria` | PaidLandingPage | Public / component-controlled |
| `/lp/driving-school-near-me` | PaidLandingPage | Public / component-controlled |
| `/lp/driving-lesson-prices` | PaidLandingPage | Public / component-controlled |
| `/lp/icbc-road-test-preparation` | PaidLandingPage | Public / component-controlled |
| `/lp/beginner-driving-lessons` | PaidLandingPage | Public / component-controlled |
| `/lp/nervous-driver-lessons` | PaidLandingPage | Public / component-controlled |
| `/lp/icbc-driving-lessons` | PaidLandingPage | Public / component-controlled |
| `/lp/road-test-confidence` | PaidLandingPage | Public / component-controlled |
| `/nervous-driver-lessons-victoria` | SeoLandingPage | Public / component-controlled |
| `/driving-lesson-discounts-victoria` | SeoLandingPage | Public / component-controlled |
| `/driving-lesson-progress-victoria` | SeoLandingPage | Public / component-controlled |
| `/road-test-readiness-victoria` | SeoLandingPage | Public / component-controlled |
| `/road-test-prep` | SeoLandingPage | Public / component-controlled |
| `/road-test-prep-victoria` | SeoLandingPage | Public / component-controlled |
| `/mock-road-test-victoria` | SeoLandingPage | Public / component-controlled |
| `/road-test-vehicle` | SeoLandingPage | Public / component-controlled |
| `/intensive-driving-course` | SeoLandingPage | Public / component-controlled |
| `/pricing` | SeoLandingPage | Public / component-controlled |
| `/faq` | Faq | Public / component-controlled |
| `/icbc-approved-driving-school` | SeoLandingPage | Public / component-controlled |
| `/bc-graduated-licensing-program` | SeoLandingPage | Public / component-controlled |
| `/driving-instructor-victoria` | SeoLandingPage | Public / component-controlled |
| `/driver-education-training` | SeoLandingPage | Public / component-controlled |
| `/courses/:slug` | CourseProductPage | Public / component-controlled |
| `/extras/:slug` | ExtraProductPage | Public / component-controlled |
| `/course-quiz` | CourseQuiz | Public / component-controlled |
| `/packages` | Packages | Public / component-controlled |
| `/cart` | Cart | Public / component-controlled |
| `/giftcard` | GiftCard | Public / component-controlled |
| `/checkout` | Checkout | Public / component-controlled |
| `/checkout/information` | CheckoutPayment | Public / component-controlled |
| `/checkout/payment` | CheckoutSecurePayment | Public / component-controlled |
| `/checkout/success` | CheckoutSuccess | Public / component-controlled |
| `/payment-plan-options` | PaymentPlanOptions | Public / component-controlled |
| `/packages/:slug` | PackageProductPage | Public / component-controlled |
| `/about` | About | Public / component-controlled |
| `/contact` | Contact | Public / component-controlled |
| `/newcomers-guide` | Redirect → /blog/newcomers-guide-bc/ | Public / component-controlled |
| `/knowledge-test-practice` | KnowledgeTestPractice | Public / component-controlled |
| `/knowledge-test-guide` | KnowledgeTestGuide | Public / component-controlled |
| `/policies` | Policies | Public / component-controlled |
| `/policies/:policyId` | PolicyDetail | Public / component-controlled |
| `/careers` | Careers | Public / component-controlled |
| `/lp/road-test-assessment` | RoadTestAssessment | Public / component-controlled |
| `/partnerships` | Partnerships | Public / component-controlled |
| `/multilingual-driving-lessons` | MultilingualDrivingLessons | Public / component-controlled |
| `/multilingual-driving-lessons/:language/:locale` | NativeLanguageLessons | Public / component-controlled |
| `/multilingual-driving-lessons/:language` | LanguageDrivingLessons | Public / component-controlled |
| `/free-trial` | FreeTrial | Public / component-controlled |
| `/apply` | Apply | Public / component-controlled |
| `/thank-you` | Apply | Public / component-controlled |
| `/careers/apply` | EmployeeApply | Public / component-controlled |
| `/careers/dashboard` | HiringDashboard (outside admin route guard; demo fallback on load error) | Public / component-controlled |
| `/blog` | Blog | Public / component-controlled |
| `/blog/how-to-pass-driving-test-victoria-bc` | Redirect → /blog/pass-road-test/ | Public / component-controlled |
| `/blog/:slug` | BlogPost | Public / component-controlled |
| `/authors/:slug` | AuthorProfile | Public / component-controlled |
| `/search` | SearchPage | Public / component-controlled |
| `/affiliate/signup` | AffiliateSignup | Public / component-controlled |
| `/affiliate/terms-and-conditions` | ReferralTerms | Public / component-controlled |
| `/affiliate/login` | AffiliateLogin | Public / component-controlled |
| `/affiliate/dashboard` | AffiliateDashboard | Affiliate session check in component |
| `/admin` | Redirect → /admin/dashboard | Public / component-controlled |
| `/admin/login` | AdminLogin | Public / component-controlled |
| `/seo/login` | SeoLogin | Public / component-controlled |
| `/seo/blogs-preview` | SeoBlogs (development only) | Public / component-controlled |
| `/admin/dashboard` | AdminDashboard | Admin guard |
| `/admin/invoices` | AdminInvoices | Admin guard |
| `/admin/courses` | AdminCourses | Admin guard |
| `/admin/knowledge-test` | AdminKnowledgeTestQuestions | Admin guard |
| `/admin/leads` | AdminLeads | Admin guard |
| `/admin/coupons` | AdminCoupons | Admin guard |
| `/admin/gift-vouchers` | AdminGiftVouchers | Admin guard |
| `/admin/affiliates` | AdminAffiliates | Admin guard |
| `/admin/referrals` | AdminReferrals | Admin guard |
| `/admin/orders` | AdminOrders | Admin guard |
| `/admin/commissions` | AdminCommissions | Admin guard |
| `/admin/payouts` | AdminPayouts | Admin guard |
| `/admin/rate-limits` | AdminRateLimits | Admin guard |
| `/seo/dashboard` | Redirect → /admin/seo | SEO guard |
| `/admin/seo` | AdminSeo | SEO guard |
| `/admin/seo/pages/:id/edit` | SeoPageEditor | SEO guard |
| `/seo/blogs` | SeoBlogs | SEO guard |
| `/ref/:affiliateCode` | ReferralRedirect | Public / component-controlled |
| `/400` | BadRequest | Public / component-controlled |
| `/bad-request` | BadRequest | Public / component-controlled |
| `/401` | Unauthorized | Public / component-controlled |
| `/unauthorized` | Unauthorized | Public / component-controlled |
| `/403` | Forbidden | Public / component-controlled |
| `/forbidden` | Forbidden | Public / component-controlled |
| `/500` | ServerError | Public / component-controlled |
| `/server-error` | ServerError | Public / component-controlled |
| `*` | NotFound | Public / component-controlled |

Additional non-router entry points:

| Path | Purpose |
|---|---|
| `/christmas/` | Standalone seasonal landing page with enquiry form |
| `/robots.txt` | Crawler instructions and sitemap reference |
| `/sitemap.xml` | Public URL discovery |

## Source references and scope

- `src/App.tsx`: route declarations, wrappers and redirects.
- `src/lib/bookingNavigation.ts`, `src/lib/bookingEnquiryContext.ts`, `src/hooks/useProductSelection.ts`, `src/hooks/useCheckoutSelection.ts`, `src/lib/cart.ts`: destination mapping and configuration recovery.
- Product, package, cart, checkout, gift-card, enquiry, affiliate, hiring and SEO page components: actions and outcomes.
- `docs/Shanayas-Website-Routing-and-Checkout-Plan.md`: original plan plus the January 2 routing-only implementation record.
- `docs/website-development-phases.md`: broader planned work; its unchecked recommendations are not treated as implemented routes.

Documentation only. No UI, routing, payment settings, live records or deployment changed while preparing this map. Route inventory coverage was checked against the current router; diagrams were reviewed against source. This task did not repeat the previous browser/payment tests or audit all backend behaviour.
