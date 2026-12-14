import { Link } from "react-router-dom";
import type { BlogPostData } from "./blogPosts";

const branch = "/locations/victoria-james-bay";
const booking = branch + "#booking-request";
const startingSlug = "driving-lessons-james-bay-getting-started";
const refresherSlug = "returning-to-driving-victoria-refresher-lessons";
const familySlug = "helping-parent-era-preparation-victoria";
const eraGuide = "/blog/enhanced-road-assessment-victoria-preparation";
const eraPackages = "/blog/era-assessments-packages-victoria-langford";
const choosingSchool = "https://www.icbc.com/driver-licensing/driver-training/Choosing-your-driving-school";
const icbcEra = "https://www.icbc.com/driver-licensing/re-exam/Enhanced-Road-Assessments";
const common = {
  author: "Shanaya's Driving School",
  date: "November 30, 2026",
  datePublished: "2026-11-30",
  dateModified: "2026-11-30",
  readTime: "3 min read",
};

export const jamesBayGettingStartedPost: BlogPostData = {
  ...common,
  slug: startingSlug,
  title: "Driving Lessons in James Bay: Getting Started at Shanaya's",
  seoTitle: "Driving Lessons in James Bay: Getting Started",
  description: "Arrange driving lessons through Shanaya's James Bay branch at 503 Niagara St. Compare lesson goals, confirm pickup and prepare your first booking.",
  category: "James Bay Driving Lessons",
  heroImage: "/landing/road-test-prep-victoria.webp",
  heroImageAlt: "Street scene outside Victoria's Steamship Terminal building.",
  heroImageWidth: 1600,
  heroImageHeight: 1172,
  relatedSlugs: [refresherSlug, familySlug],
  content: (
    <>
      <p>
        <strong>Shanaya&apos;s Driving School&apos;s James Bay branch is at 503 Niagara St,
        Victoria, BC V8V 2G4.</strong> To arrange lessons, tell us your licence stage, previous
        driving experience and what you want to work towards. We offer beginner support,
        refresher and confidence lessons, and road-test preparation through our{" "}
        <Link to={branch}>Victoria Location in James Bay</Link>.
      </p>
      <p>
        The most useful first decision is the purpose of your booking. Someone starting from
        the beginning, someone returning after a break and someone with an assessment appointment
        may need different conversations with the school.
      </p>

      <h2>Choose a starting point for your enquiry</h2>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200">
        <table style={{ minWidth: 0 }}>
          <caption>Match your starting point to a lesson enquiry</caption>
          <thead><tr><th scope="col" style={{ width: "38%" }}>Your situation</th><th scope="col">What to discuss</th></tr></thead>
          <tbody>
            <tr><th scope="row">New to driving</th><td>Your current licence stage, any previous instruction and the support you want for a first lesson.</td></tr>
            <tr><th scope="row">Returning after a break</th><td>When you last drove and which everyday journeys you want to feel more comfortable making.</td></tr>
            <tr><th scope="row">Preparing for an appointment</th><td>Whether it is a road test or ERA, the confirmed date and office, and the preparation you are seeking.</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        You can explore the <Link to="/courses/beginner-driving-course">beginner course</Link>,
        our <Link to={"/blog/" + refresherSlug}>refresher lesson planning guide</Link>, or{" "}
        <Link to={eraGuide}>ERA preparation information</Link> before contacting us. If you are
        unsure which applies, describe your situation rather than selecting a course by its name alone.
      </p>

      <h2>Confirm where your lesson will start</h2>
      <p>
        We offer door-to-door pickup in James Bay, the Beacon Hill Park area, Downtown Victoria
        and Fairfield, as well as other areas listed on the{" "}
        <Link to={branch}>branch page</Link>. Give us your exact address and available times
        so we can confirm the meeting point. The office address and your lesson pickup point
        may be different.
      </p>
      <p>
        If you live in an apartment building, include the entrance or meeting-point details
        when confirming the booking. If you want to start from work and finish elsewhere,
        ask about that arrangement before assuming it fits the session.
      </p>

      <h2>Make the lesson goal specific</h2>
      <p>
        Our James Bay service includes automatic dual-control vehicles and support for city
        driving, parking and confidence. A useful enquiry connects those options to a goal:
        “I want help with parking for appointments,” or “I have driven before but would like
        to discuss lessons for downtown trips.”
      </p>
      <p>
        These are examples of goals, not a fixed lesson itinerary. Your instructor selects
        suitable practice according to your current skills and conditions. If you are preparing
        for a test, identify that separately so the booking conversation can address it.
      </p>

      <h2>What to confirm before your first session</h2>
      <ul>
        <li>The course or session you are booking and its duration.</li>
        <li>The date, start time, meeting point and vehicle arrangement.</li>
        <li>What to bring and how to contact the team if your arrangements change.</li>
        <li>How feedback is given and which booking or rescheduling terms apply.</li>
      </ul>
      <p>
        <a href={choosingSchool}>ICBC recommends discussing the course outline</a> and obtaining
        the school&apos;s written service and policy information before choosing training.
        Keep your booking confirmation somewhere easy to find.
      </p>

      <h2>Send a James Bay lesson enquiry</h2>
      <p>
        For example: “I am looking for lessons in James Bay. I currently hold [licence class],
        last drove [when], and would like help with [goal]. My preferred days are [days], and
        I would like to discuss pickup from [area].”
      </p>
      <p>
        <Link to={booking}>Request a lesson through the James Bay page</Link>, or call{" "}
        <a href="tel:+12505423673">250-542-3673</a>. Our listed branch hours are 9:00 AM–9:00 PM,
        Monday to Sunday; lesson times are confirmed individually. Mention James Bay when
        contacting us, as our Victoria and Langford branches share the same phone number.
      </p>
    </>
  ),
};

export const victoriaRefresherPost: BlogPostData = {
  ...common,
  slug: refresherSlug,
  title: "Returning to Driving in Victoria: Refresher Lessons for Everyday Trips",
  seoTitle: "Refresher Driving Lessons in Victoria: Everyday Trips",
  description: "Plan refresher driving lessons around the trips you want to make in Victoria. Explore James Bay support, parking goals and questions for your first session.",
  category: "Returning Drivers",
  heroImage: "/landing/nervous-driver-lessons-victoria.webp",
  heroImageAlt: "A driver seen from behind, holding a steering wheel.",
  heroImageWidth: 1600,
  heroImageHeight: 1068,
  relatedSlugs: [startingSlug, "learning-to-drive-as-an-adult-victoria"],
  content: (
    <>
      <p>
        <strong>Refresher lessons at Shanaya&apos;s Driving School are an option for licensed
        drivers returning after a break.</strong> Start with the journeys you want to make
        again, then discuss your previous experience and current concerns with the school.
        Our <Link to={branch}>James Bay branch at 503 Niagara St</Link> offers a local point
        of contact for Victoria drivers.
      </p>
      <p>
        You may have driven regularly elsewhere, relied on transit for several years, or
        stopped making particular trips. Those starting points are different. A clear
        explanation of your experience helps make the booking conversation more useful
        than simply asking for “a confidence lesson”.
      </p>

      <h2>Build a short list of everyday journeys</h2>
      <p>
        Choose two or three trips that matter to you. Write down the destination, why you
        want to make the trip and the part you would like to discuss with an instructor.
        The following are hypothetical examples, not prescribed practice routes:
      </p>
      <ul>
        <li><strong>A James Bay shopping trip:</strong> “I would like to discuss parking and getting comfortable with a familiar local journey.”</li>
        <li><strong>An appointment in Downtown Victoria:</strong> “I want support with city driving and deciding which skills need attention before I make this trip alone.”</li>
        <li><strong>A visit in Fairfield:</strong> “I would like a refresher after time away from driving, with feedback on my current habits.”</li>
      </ul>
      <p>
        The destination gives the instructor context; it does not determine where the lesson
        must take place. Your skills, licence conditions and the day&apos;s conditions matter
        when planning a session.
      </p>

      <h2>Explain what changed since you last drove</h2>
      <p>
        Before enquiring, note when you last drove regularly, the kinds of journeys you used
        to make and any previous instruction. Include whether you are returning to a familiar
        vehicle or adjusting to a different one. Describe concerns in ordinary language:
        “Parking feels unfamiliar,” or “I would like more explanation before trying busy traffic.”
      </p>
      <p>
        If you are unsure about your current licence status or have received official
        instructions, resolve that with ICBC before assuming a lesson booking authorises
        driving. A refresher course is training, not a decision about your licence.
      </p>

      <h2>Compare the support with your goal</h2>
      <p>
        Our <Link to="/courses/refresher-driving-course">Refresher Driving Course</Link> focuses
        on reviewing driving skills and rebuilding confidence. The James Bay service also
        supports parking, downtown and highway-confidence goals. Explain which of these
        matters to you and ask how the proposed sessions would address it.
      </p>
      <p>
        If you are learning for the first time, our{" "}
        <Link to="/blog/learning-to-drive-as-an-adult-victoria">adult learner guide</Link> is a
        better starting point. If you have an ERA request, identify that when enquiring and
        read our <Link to={eraGuide}>ERA preparation guide</Link>. The purpose of the booking
        should be clear before you choose it.
      </p>

      <h2>Use feedback to decide the next step</h2>
      <p>After a session, useful questions include:</p>
      <ul>
        <li>Which parts of today&apos;s driving did we review?</li>
        <li>What needs further attention, and how would another session address it?</li>
        <li>Which of my everyday-trip goals should we discuss next?</li>
        <li>What should I clarify before arranging any practice outside lessons?</li>
      </ul>
      <p>
        Record the answers in your own notes. An observed skill discussion is more useful
        than measuring progress only by how many sessions you have taken. There is no
        universal lesson count that establishes readiness for every driver.
      </p>

      <h2>Arrange refresher lessons through James Bay</h2>
      <p>
        <Link to={booking}>Send the Victoria team a lesson enquiry</Link> with your experience,
        two trip goals and available days. Pickup is available in James Bay and other listed
        Victoria areas; confirm the exact meeting point and session arrangements with us.
        You can also call <a href="tel:+12505423673">250-542-3673</a>.
      </p>
      <p>
        Before committing, discuss the course outline and ask for the written service
        information, as <a href={choosingSchool}>ICBC recommends when choosing a driving school</a>.
        That gives you a clear record of the training you are arranging.
      </p>
    </>
  ),
};

export const parentEraSupportPost: BlogPostData = {
  ...common,
  slug: familySlug,
  title: "Helping a Parent Arrange ERA Preparation in Victoria",
  seoTitle: "Helping a Parent Arrange ERA Preparation in Victoria",
  description: "Help a parent organise ERA preparation in Victoria with a shared appointment checklist, booking questions and support from Shanaya's James Bay branch.",
  category: "ERA Preparation",
  heroImage: "/landing/road-test-prep-victoria.webp",
  heroImageAlt: "Street scene outside Victoria's Steamship Terminal building.",
  heroImageWidth: 1600,
  heroImageHeight: 1172,
  relatedSlugs: ["enhanced-road-assessment-victoria-preparation", "era-assessments-packages-victoria-langford"],
  content: (
    <>
      <p>
        <strong>You can help a parent arrange ERA preparation by keeping appointment details
        organised and asking what support they want.</strong> Shanaya&apos;s Driving School
        offers preparation and private driving assessments in Victoria, with a{" "}
        <Link to={branch}>James Bay branch at 503 Niagara St</Link>. Involve the driver in
        choosing the service and confirming the arrangements.
      </p>

      <h2>Start with the request your parent received</h2>
      <p>
        Ask whether your parent would like to go through the letter together. Identify who
        sent it, what it asks them to do and the timeframe.{" "}
        <a href={icbcEra}>ICBC explains that the official Enhanced Road Assessment is administered
        for RoadSafetyBC</a>, with the deadline specified in the driver&apos;s letter.
        Referrals are not based on age alone.
      </p>
      <p>
        A school preparation session is separate from the official ERA. Keep both appointments
        clearly labelled, and use the official contact details for questions about the
        assessment request. Our <Link to={eraGuide}>ERA process guide</Link> explains that
        distinction without turning the school into the assessment authority.
      </p>

      <h2>Ask what help would be welcome</h2>
      <p>
        Begin with a practical question: “Would it help if we wrote down your questions and
        contacted the school together?” Your parent may want help comparing options, arranging
        transport or remembering dates. They may prefer to speak with the instructor themselves.
      </p>
      <p>
        Avoid choosing a package solely because another person used it. Ask what your parent
        wants to understand about their driving and what they would like explained before a
        session. Their priorities should be part of the enquiry, even when you are helping
        with the administration.
      </p>

      <h2>Keep one shared appointment record</h2>
      <p>
        A short written record can prevent a lesson time being mistaken for an official
        assessment time. Include these details for each booking:
      </p>
      <ol>
        <li><strong>Appointment type:</strong> school preparation, private driving assessment or official ERA.</li>
        <li><strong>Date and location:</strong> the confirmed start time, meeting address and any arrival instructions.</li>
        <li><strong>Contact:</strong> the organisation to call if a detail is unclear or an arrangement changes.</li>
        <li><strong>Transport:</strong> how your parent will get there and return, and who is helping if needed.</li>
        <li><strong>Questions:</strong> what your parent wants answered before the appointment.</li>
      </ol>
      <p>
        Keep the original official letter available. A summary is useful for coordination,
        but it should not replace the actual instructions. If two pieces of information
        appear to conflict, contact the organisation responsible for that appointment.
      </p>

      <h2>Questions for Shanaya&apos;s before booking</h2>
      <ul>
        <li>Is a private assessment or a preparation lesson the appropriate enquiry for the driver&apos;s stated goal?</li>
        <li>What is included in the proposed booking, and how long is each session?</li>
        <li>How is feedback explained to the driver?</li>
        <li>How can a family member help with communication, if the driver wants that involvement?</li>
        <li>Where will the session start, and which vehicle arrangements need confirming?</li>
      </ul>
      <p>
        Our <Link to={eraPackages}>ERA assessment and package guide</Link> helps you compare
        the purposes of school services. Confirm any requested written summary or extra
        arrangement separately. Do not assume family involvement includes travelling in
        the lesson vehicle.
      </p>

      <h2>Keep expectations clear</h2>
      <p>
        Preparation is an opportunity to review driving and discuss support. It does not
        guarantee a licensing outcome. The{" "}
        <a href="https://www2.gov.bc.ca/gov/content/transportation/driving-and-cycling/roadsafetybc/medical-fitness/road-assess">Province&apos;s ERA guidance</a>{" "}
        explains that RoadSafetyBC considers assessment results with other information
        when making a licensing decision.
      </p>
      <p>
        After a school session, ask your parent whether the explanations were clear and
        whether there are questions they want to raise. Help record those questions if
        invited, rather than treating the session as a verdict on their independence.
      </p>

      <h2>Contact the James Bay team together</h2>
      <p>
        <Link to={booking}>Enquire through the James Bay branch page</Link> or call{" "}
        <a href="tel:+12505423673">250-542-3673</a>. Explain that you are helping a parent
        organise ERA preparation, mention their preferred contact arrangements and confirm
        the lesson meeting point. Official process information was checked November 30, 2026.
      </p>
    </>
  ),
};
