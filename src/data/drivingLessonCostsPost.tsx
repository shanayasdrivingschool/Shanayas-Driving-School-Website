import { Link } from "react-router-dom";
import { googleReviewsUrl } from "./beginnerCourseLanding";
import type { BlogPostData } from "./blogPosts";

// One source for the visible dropdown answers and both versions of the FAQ schema.
const costFaqs = [
  {
    question: "How much are driving lessons in Victoria, BC in 2026?",
    answer: "Shanaya’s standard rate is $89 CAD per hour before GST. We run promotions throughout the year. When a 30% discount applies to your booking, a one-hour lesson works out to $62.30 before GST. Call 250-542-3673 to confirm the current offer, eligible lessons, available dates and final price.",
  },
  {
    question: "Do you offer Christmas, New Year and other seasonal discounts?",
    answer: "Yes. Shanaya's runs promotions and discounts throughout the year, including Christmas and New Year offers. The discount, eligible services and booking dates depend on the promotion. Contact us for the offer available for your booking and confirm whether discounts can be combined before paying.",
  },
  {
    question: "Do police officers and firefighters get a discount?",
    answer: "Yes. We offer Heroes discounts for police officers and firefighters. Contact the school to confirm eligibility, the discount amount, any evidence required and the lessons or packages covered. Do not assume this discount combines with another promotion.",
  },
  {
    question: "Can I try a lesson before committing?",
    answer: "Yes. Request a free trial driving lesson through our free-trial page. Trials last 30–60 minutes depending on the instructor, circumstances and availability. Our team confirms your appointment, duration and pickup arrangements after you submit the request. This gives nervous learners a first step before choosing paid lessons.",
  },
  {
    question: "What makes professional driving lessons worth the cost?",
    answer: "The value is individual feedback: understanding what you already do well, working on the areas that need attention and leaving with a clearer practice plan. Patient explanations and a lesson paced to your experience can make learning more manageable. Progress varies, so choose instruction around your needs rather than a promised number of lessons or a guaranteed pass.",
  },
  {
    question: "Does the lesson price include a car for my road test?",
    answer: "A standard lesson includes the school car during that lesson. Road-test-day vehicle use is a separate service unless your chosen package includes it. Ask for the preparation time, vehicle use, applicable discount and final total to be itemised. ICBC test and licensing fees are separate.",
  },
];

const callHref = "tel:+12505423673";
const callButtonClass = "inline-flex min-h-12 items-center justify-center rounded-lg bg-[#1d52a1] px-5 py-3 text-center !text-white !no-underline hover:bg-[#17488d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700";

export const drivingLessonCostsPost: BlogPostData = {
  slug: "driving-lessons-cost-victoria-bc-2026",
  title: "How Much Do Driving Lessons Cost in Victoria, BC in 2026?",
  seoTitle: "Driving Lesson Costs in Victoria, BC (2026)",
  description:
    "Explore driving lesson costs in Victoria, free trials, Christmas and New Year promotions, and Heroes discounts for police officers and firefighters. Terms apply.",
  heroImage: "/landing/pricing.webp",
  author: "Shanaya's Driving School",
  date: "September 6, 2026",
  datePublished: "2026-09-05",
  dateModified: "2026-12-30",
  readTime: "7 min read",
  category: "Lesson Costs",
  faqs: costFaqs,
  relatedSlugs: [
    "pass-road-test",
    "icbc-road-test-victoria-mckenzie-office",
    "newcomers-guide-bc",
  ],
  content: (
    <>
      <p>
        Shanaya&apos;s standard 60-minute driving lesson in Victoria is <strong>$89 CAD before GST</strong>.
        The amount you pay depends on the service, any eligible promotion and additional arrangements.
        Check the <Link to="/pricing">lesson pricing</Link> and ask for your full total before paying.
        Road-test-day vehicle use is a separate service unless your chosen package includes it.
      </p>
      <p>
        We run promotions throughout the year, including Christmas and New Year offers, and provide
        Heroes discounts for police officers and firefighters. Ask which discount applies to your
        booking. If you feel nervous about getting started, <Link to="/free-trial/">request a free trial lesson</Link>.
      </p>
      <p>
        To compare driving lessons fairly, check what each price covers: appointment length,
        actual practice-driving time, instruction and feedback, pickup, taxes and cancellation terms.
        This guide explains Shanaya&apos;s listed prices and offers, with questions you can use when
        comparing schools. It is not an independent survey of Victoria&apos;s driving-school prices.
      </p>

      <h2>What should you compare before paying?</h2>
      <div className="overflow-x-auto rounded-xl border border-slate-200" role="region" aria-label="Driving lesson comparison checklist" tabIndex={0}>
        <table className="!min-w-0 table-fixed">
          <caption>Ask each school for these details for the service you are considering.</caption>
          <thead><tr><th scope="col" className="w-[32%]">Compare</th><th scope="col">What to confirm</th></tr></thead>
          <tbody>
            <tr><th scope="row">Lesson time</th><td>Appointment duration, actual practice-driving time and time for explanations or feedback.</td></tr>
            <tr><th scope="row">Progress</th><td>How lesson goals are agreed, how feedback is given and why further lessons are recommended.</td></tr>
            <tr><th scope="row">Pickup</th><td>Your approved meeting point, availability and any additional charge.</td></tr>
            <tr><th scope="row">Test-day vehicle</th><td>Whether it is included, any required lesson purchase, preparation time and other conditions.</td></tr>
            <tr><th scope="row">Changes</th><td>Notice deadlines, cancellation charges, credits and the calculation for withdrawing from a package.</td></tr>
            <tr><th scope="row">Total price</th><td>The CAD subtotal, applicable taxes and all required purchases for your booking.</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        Keep the written quote and booking terms so you can refer to what was agreed. For Shanaya&apos;s,
        read the <Link to="/policies/student-service-and-road-test-policy">service and pickup policy</Link>{" "}
        alongside the <Link to="/policies/cancellation-and-rescheduling">cancellation and refund terms</Link>.
        Our <Link to="/nervous-driver-lessons-victoria">nervous-driver lesson page</Link>{" "}
        explains how to start with a free trial and build skills through guided practice.
      </p>

      <h2>Start with the progress you want to feel</h2>
      <p>
        An hour behind the wheel is most useful when you understand what you are practising and why.
        Personal instruction gives you someone who can explain an unfamiliar task, notice a habit
        you have missed and help you decide what to work on next. That is the value to look for
        when comparing driving lessons in Victoria, BC.
      </p>
      <p>
        For a beginner, that might mean learning the foundations without feeling rushed. For a nervous
        driver, it may be the chance to ask questions in a patient setting. For someone preparing for
        a road test, it can mean getting specific feedback instead of wondering whether more practice
        is helping. The lesson should meet you at your current stage.
      </p>
      <figure className="my-7">
        <blockquote cite={googleReviewsUrl}>
          “The lessons were professional, supportive, and helped build my son’s skills and confidence behind the wheel.”
        </blockquote>
        <figcaption className="text-sm">Vanessa Nicdao · excerpt from a Google review · <a href={googleReviewsUrl} target="_blank" rel="noopener noreferrer">Read reviews on Google</a></figcaption>
      </figure>
      <p>
        Vanessa’s experience captures what many parents want from lessons: progress they can see and
        a learning environment their child feels comfortable in. It is one family’s experience,
        rather than a promise that every learner will progress at the same pace.
      </p>

      <h2>Christmas, New Year and year-round promotions</h2>
      <p>
        Once you know what kind of support will move you forward, it becomes easier to plan what to
        spend. Our standard 60-minute lesson is <strong>$89 CAD before GST</strong>. That hour is built
        around your current ability, the skills you want to strengthen and useful feedback for your
        next practice session.
      </p>
      <p>
        Affordability matters when lessons need to fit around school, rent or family expenses, so we
        run promotions through the year, including Christmas and New Year offers. Ask about the
        promotion available for your chosen lesson or package. For example, when a 30% discount
        applies to a standard one-hour lesson, the price is $62.30 CAD before GST, saving $26.70.
        This calculation does not establish which promotion applies to your booking.
      </p>
      <h3>Heroes discounts for police officers and firefighters</h3>
      <p>
        Police officers and firefighters can ask about our Heroes discount. Contact the school to
        confirm the amount, eligibility, any evidence required and the lessons or packages covered.
        We will also explain whether it can be combined with another offer.
      </p>
      <h3>Nervous about starting? Request a free trial</h3>
      <p>
        A free trial gives you a first step into learning with Shanaya&apos;s. Trials last 30–60 minutes,
        depending on the instructor, circumstances and availability. <Link to="/free-trial/">Send a free-trial request</Link>{" "}
        with your pickup address and preferred time. Our team confirms the appointment, duration
        and meeting arrangements before you attend.
      </p>
      <p>
        Call <a href={callHref}>250-542-3673</a> for available discounts and trial options. We will
        confirm what applies to your chosen course and dates, including any eligibility conditions.
        Please check before paying rather than assuming an earlier offer is still running or that
        separate discounts can be combined.
      </p>
      <figure className="my-7">
        <blockquote cite={googleReviewsUrl}>
          “The school was also very flexible in scheduling my lessons around my availability, which made the whole learning process stress-free.”
        </blockquote>
        <figcaption className="text-sm">Divya Pandya · excerpt from a Google review · <a href={googleReviewsUrl} target="_blank" rel="noopener noreferrer">Explore more student experiences</a></figcaption>
      </figure>
      <p>
        Divya also described the instruction as offering “great value for the quality of instruction
        they provide.” Price matters, but so does finding lessons you can attend and a teaching
        approach that helps you learn.
      </p>

      <h2>How discounts can change your lesson budget</h2>
      <p>
        To understand driving lessons prices in 2026, compare actual instruction time and the offer
        available to you. Here is how our standard hourly rate compares with a 30% reduction when
        the selected instruction qualifies. All figures are CAD before GST; test-day services and
        ICBC fees are separate.
      </p>
      <div className="overflow-x-auto rounded-xl border border-slate-200" role="region" aria-label="Standard and eligible discounted lesson budgets" tabIndex={0}>
        <table>
          <caption>Illustrative budgets if a 30% discount applies to every hour booked; not package quotes or confirmation of an active offer.</caption>
          <thead><tr><th scope="col">Instruction time</th><th scope="col">Standard subtotal</th><th scope="col">With 30% off</th></tr></thead>
          <tbody>
            <tr><th scope="row">1 hour</th><td>$89</td><td>$62.30</td></tr>
            <tr><th scope="row">5 hours</th><td>$445</td><td>$311.50</td></tr>
            <tr><th scope="row">10 hours</th><td>$890</td><td>$623</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        Choose the hours around your learning needs. These examples show what a discount could mean
        for your budget, not how many lessons you must buy. Confirm the current offer and itemised
        total when booking; a suitable starting plan is more useful than buying hours simply
        because they are on sale.
      </p>

      <h2>Choose the right lessons for your stage</h2>
      <p>
        If you are looking for <Link to="/courses/beginner-driving-course">beginner driving lessons
        in Victoria</Link>, ask how the first sessions build foundations and how your instructor
        will explain progress. Our standard lessons include a licensed instructor and a dual-control
        school car. Pickup and drop-off are available within the service area, subject to scheduling;
        confirm your address and arrangement when booking.
      </p>
      <p>
        Individual lessons can be a useful starting point when you want to experience the teaching
        or focus on a particular concern. A <Link to="/packages">lesson package</Link> may suit a
        learner who wants a planned sequence. Ask which option fits your experience and whether the
        current discount applies to that choice.
      </p>
      <p>
        If your test is approaching, compare a preparation lesson with a
        <Link to="/courses/lesson-road-test-prep-course"> road-test package</Link>. Check how much
        instruction and vehicle use each contains. Keeping those details clear helps you choose
        useful support without paying for services you do not need.
      </p>

      <h2>Get more value from every appointment</h2>
      <p>
        If you feel stuck, we will explain what went wrong and guide you through practice focused on
        that issue. As your skills develop, your instructor will encourage more challenging tasks
        when the conditions and your driving make it safe. Your learning matters: the aim is to help
        you understand and perform the task, with opportunities to ask questions and take a break.
      </p>
      <p>
        Tell your instructor what feels difficult, ask questions while an explanation is fresh and
        leave knowing your next practice priority. When legal supervised practice is available,
        use it to build on the feedback from your lesson. ICBC’s free
        <a href="https://www.icbc.com/driver-licensing/driving-guides/Tuning-Up-for-Drivers" target="_blank" rel="noopener noreferrer"> Tuning Up for Drivers guide</a>
        is another resource you can use alongside instruction.
      </p>
      <p>
        When comparing a driving instructor in Victoria, BC, look for a clear course outline,
        patient communication and written booking terms. ICBC’s
        <a href="https://www.icbc.com/driver-licensing/driver-training/Choosing-your-driving-school" target="_blank" rel="noopener noreferrer"> advice on choosing a driving school</a>
        explains the licensing and service information to check. A good price becomes good value
        when you understand what you are buying and how it supports your goals.
      </p>
      <p>
        Before you book, confirm the lesson length, applicable discount, pickup arrangement and
        final total. Read the <Link to="/policies/cancellation-and-rescheduling">cancellation terms</Link>
        so the schedule fits your commitments. No lesson count can guarantee a test result, but
        a clear plan gives you a more useful starting point than guesswork.
      </p>

      <h2>Frequently asked questions</h2>
      <div className="my-6 space-y-3">
        {costFaqs.map((faq) => (
          <details key={faq.question} className="group rounded-xl border border-slate-200 bg-white open:border-blue-300 open:bg-blue-50/40">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-5 font-bold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 [&::-webkit-details-marker]:hidden">
              <span>{faq.question}</span>
              <span aria-hidden="true" className="shrink-0 text-2xl text-blue-700 group-open:hidden">+</span>
              <span aria-hidden="true" className="hidden shrink-0 text-2xl text-blue-700 group-open:inline">−</span>
            </summary>
            <p className="!mb-0 px-5 pb-5">{faq.answer}</p>
          </details>
        ))}
      </div>

      <h2>Check your road-test readiness</h2>
      <p>
        During your final preparation lessons, your instructor will discuss whether your driving
        is ready for the test and explain what still needs practice. You can also book a{" "}
        <Link to="/courses/mock-test-evaluation">Mock Test Evaluation</Link> for test-style practice
        and feedback. Confirm its duration and coverage before booking. The separate{" "}
        <Link to="/policies/49-99-road-test-readiness-assessment">$49.99 Mock Test</Link> is a focused
        readiness check with a verbal result, rather than a full-length simulation; detailed issue
        analysis is available through the <Link to="/lp/road-test-assessment/">Road-Test Assessment</Link>.
        These are independent school services and do not guarantee an ICBC pass.
      </p>

      <h2>Start with a free trial or ask about offers</h2>
      <p>
        You do not need to arrive with every lesson planned. Tell us where you are starting, what
        you want to feel more confident doing and the budget you have in mind. We can talk through
        suitable lessons, current seasonal or Heroes discounts and a free-trial request.
      </p>
      <aside aria-label="Ask about lessons and discounts" className="my-6 rounded-xl border border-blue-200 bg-blue-50 p-6">
        <p className="text-xl font-bold text-slate-900">Your next step can be a simple conversation.</p>
        <p>Call for today’s offers and trial availability, or send a booking enquiry with your preferred dates.</p>
        <div className="flex flex-wrap gap-3">
          <a href={callHref} className={callButtonClass}>Call 250-542-3673</a>
          <Link to="/free-trial/" className={callButtonClass}>Request a free trial</Link>
          <Link to="/apply" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-blue-700 px-5 py-3 text-center !no-underline hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">Enquire about lessons and offers</Link>
        </div>
      </aside>
      <p className="text-sm text-slate-500">
        Standard-rate evidence was recorded September 6, 2026. Year-round promotions, seasonal
        offers and police/firefighter discounts were confirmed by the school on December 30, 2026.
        Confirm the current discount, eligibility, dates and final amount before payment.
        Review excerpts reflect individual experiences.
      </p>
    </>
  ),
};
