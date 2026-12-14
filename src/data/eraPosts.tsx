import { Link } from "react-router-dom";
import type { BlogPostData } from "./blogPosts";

const icbcEra = "https://www.icbc.com/driver-licensing/re-exam/Enhanced-Road-Assessments";
const provincialEra = "https://www2.gov.bc.ca/gov/content/transportation/driving-and-cycling/roadsafetybc/medical-fitness/road-assess";
const course = "/courses/seniors-driving-course";
const guideSlug = "enhanced-road-assessment-victoria-preparation";
const packagesSlug = "era-assessments-packages-victoria-langford";

const common = {
  heroImage: "/landing/road-test-prep-victoria.webp",
  heroImageAlt: "Street scene outside Victoria's Steamship Terminal building.",
  heroImageWidth: 1600,
  heroImageHeight: 1172,
  author: "Shanaya's Driving School",
  date: "November 30, 2026",
  datePublished: "2026-11-29",
  dateModified: "2026-11-30",
  category: "ERA Preparation",
};

export const eraPreparationPost: BlogPostData = {
  ...common,
  slug: guideSlug,
  title: "Enhanced Road Assessment in Victoria: What to Expect and How to Prepare",
  seoTitle: "Enhanced Road Assessment Victoria: ERA Preparation Guide",
  description: "Understand the official ERA process and how Shanaya's Driving School supports drivers in Victoria and Langford with preparation and private assessments.",
  readTime: "3 min read",
  relatedSlugs: [packagesSlug, "helping-parent-era-preparation-victoria"],
  content: (
    <>
      <p>
        <strong>Shanaya&apos;s Driving School offers Enhanced Road Assessment (ERA) preparation
        and private driving assessments in Victoria and Langford.</strong> Our school sessions
        help you review your driving and discuss preparation. The official ERA is administered
        by ICBC for RoadSafetyBC, as explained in <a href={icbcEra}>ICBC&apos;s ERA guide</a>.
      </p>
      <p>
        If you have received an assessment request, start by identifying the appointment you
        need and the deadline in your letter. Then decide what support you want before it.
        Booking a school session and booking the official assessment are separate tasks.
      </p>

      <h2>What is an Enhanced Road Assessment?</h2>
      <p>
        ERA is part of the driver medical-fitness process for Class 5 and 7 drivers. RoadSafetyBC
        sends a letter when an assessment is required. Referrals can apply at any age; they are
        not based on age alone. Follow the timeframe in your own letter. See the{" "}
        <a href={icbcEra}>official referral and booking information</a> for the current process.
      </p>
      <p>
        The <a href={provincialEra}>Province&apos;s ERA guidance</a> describes an appointment
        lasting about 90 minutes: vehicle orientation, a 45-minute drive and a review afterwards.
        RoadSafetyBC considers the results alongside other information when making a licensing
        decision. A school assessment does not replace that process or decide your licence status.
      </p>

      <h2>How Shanaya&apos;s can help with ERA preparation</h2>
      <p>
        Our <Link to={course}>ERA preparation programme</Link> focuses on reviewing driving habits,
        awareness and road rules. You can contact us about a private driving assessment, preparation
        lessons or an ERA package. Explain what prompted your enquiry and what you would like to
        understand about your driving before choosing an arrangement.
      </p>
      <p>
        For example, you might want to discuss a part of everyday driving that feels less familiar,
        or ask how a review session differs from ongoing lessons. These are useful starting points
        for a conversation with the school. They do not establish how many sessions you need or
        predict an assessment result.
      </p>
      <p>
        A family member helping with arrangements can prepare questions with you. Keep your own
        concerns at the centre of the conversation: what you want explained, what support you
        would find useful and which appointment you are preparing for.
      </p>

      <h2>A checklist for organising your appointments</h2>
      <ol>
        <li><strong>Read the request.</strong> Note the organisation that sent it, the assessment requested and the deadline. Keep these details together.</li>
        <li><strong>Confirm the official booking.</strong> Use the instructions in your letter and <a href={icbcEra}>ICBC&apos;s ERA booking information</a>. A lesson confirmation from Shanaya&apos;s is not an ICBC appointment.</li>
        <li><strong>Explain your preparation goal.</strong> Tell the school whether you want a private assessment, lessons or help choosing a package.</li>
        <li><strong>Confirm the practical arrangements.</strong> Ask about session duration, meeting location, vehicle arrangements and the feedback you will receive.</li>
        <li><strong>Keep the bookings separate.</strong> Record the school session and official appointment individually, including who to contact if an arrangement changes.</li>
      </ol>
      <p>
        If something in the official request is unclear, contact the organisation identified in
        it before assuming a school session will satisfy the requirement. Bring the relevant
        appointment details to your booking conversation rather than relying on an informal
        description such as “a senior driving test”.
      </p>

      <h2>Where can you find preparation information?</h2>
      <p>
        The <a href={provincialEra}>provincial preparation guidance</a> points drivers to ICBC&apos;s
        study guides and refresher training. Use those official resources for the assessment
        process, and the school&apos;s course information for the service you are booking.
        For help comparing school options, read our{" "}
        <Link to={"/blog/" + packagesSlug}>ERA assessment and package guide</Link>.
      </p>

      <h2>Arrange ERA preparation in Victoria or Langford</h2>
      <p>
        <Link to="/contact">Contact Shanaya&apos;s Driving School</Link> with your preferred area,
        availability and preparation goal. We have a <Link to="/locations/langford">Langford location</Link>{" "}
        and a <Link to="/locations/victoria-james-bay">Victoria James Bay location</Link>; confirm
        the actual meeting location for your session when booking.
      </p>
      <h2>ERA preparation through our James Bay branch</h2>
      <p>
        Our Victoria branch is at <strong>503 Niagara St, Victoria, BC V8V 2G4</strong>.
        <Link to="/locations/victoria-james-bay#booking-request"> Send a James Bay preparation enquiry</Link>{" "}
        with your goal and available days. If a family member is helping organise the booking,
        our <Link to="/blog/helping-parent-era-preparation-victoria">guide to helping a parent arrange ERA preparation</Link>{" "}
        provides a shared appointment checklist. Confirm your lesson meeting point separately
        from the location of your official assessment.
      </p>
      <p>
        This guide was prepared by Shanaya&apos;s Driving School using the linked ICBC and
        RoadSafetyBC information, checked November 30, 2026. Your official correspondence remains
        the starting point for requirements specific to you.
      </p>
    </>
  ),
};

export const eraPackagesPost: BlogPostData = {
  ...common,
  slug: packagesSlug,
  title: "ERA Assessments and Preparation Packages at Shanaya's Driving School",
  seoTitle: "ERA Assessments & Packages in Victoria and Langford",
  description: "Explore ERA preparation, private driving assessments and packages at Shanaya's Driving School in Victoria and Langford, with questions to ask before booking.",
  readTime: "3 min read",
  relatedSlugs: [guideSlug, "helping-parent-era-preparation-victoria"],
  content: (
    <>
      <p>
        <strong>Shanaya&apos;s Driving School offers ERA preparation, private driving assessments
        and ERA packages for drivers in Victoria and Langford.</strong> To choose a suitable
        arrangement, start with your goal: understanding your current driving, reviewing skills
        through lessons, or organising preparation ahead of an official ERA appointment.
      </p>
      <p>
        Our services are school-based preparation. <a href={icbcEra}>ICBC administers the official
        Enhanced Road Assessment for RoadSafetyBC</a>. A Shanaya&apos;s booking does not replace
        that appointment or provide a licensing decision.
      </p>

      <h2>Private assessment, lesson or ERA package?</h2>
      <p>
        These enquiries have different purposes. Use the comparison below to explain what you
        are looking for, then ask the school to confirm the scope of the arrangement before booking.
      </p>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200">
        <table style={{ minWidth: 0 }}>
          <caption>Choosing the focus of your ERA preparation enquiry</caption>
          <thead><tr><th scope="col" style={{ width: "36%" }}>Your enquiry</th><th scope="col">What to discuss with the school</th></tr></thead>
          <tbody>
            <tr><th scope="row">Private driving assessment</th><td>You want to review your current driving. Ask what is observed and how feedback is provided.</td></tr>
            <tr><th scope="row">Preparation lessons</th><td>You want time to revisit driving habits or road rules. Explain the areas you would like to discuss.</td></tr>
            <tr><th scope="row">ERA package</th><td>You want to organise preparation across a booking arrangement. Confirm the sessions, timing and inclusions offered for your needs.</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        Our <Link to={course}>ERA programme page</Link> describes the focus on safe habits,
        awareness and road-rule review. An assessment enquiry does not automatically include
        every lesson or extra service. Make sure the arrangement you confirm matches the support
        you are seeking.
      </p>

      <h2>Questions to ask about an ERA package</h2>
      <ul>
        <li><strong>Sessions:</strong> What is the number and duration of the sessions in this arrangement?</li>
        <li><strong>Purpose:</strong> Which sessions are for assessing current driving, and which are for instruction or review?</li>
        <li><strong>Feedback:</strong> How will the instructor explain the observations and suggested next steps?</li>
        <li><strong>Timing:</strong> What appointments are available before the date you are working towards?</li>
        <li><strong>Location and vehicle:</strong> Where will you meet, and what vehicle arrangements apply to each booking?</li>
        <li><strong>Changes:</strong> What terms apply if you need to move a session or your official appointment changes?</li>
      </ul>
      <p>
        If you need a written summary or a vehicle for the official appointment, ask specifically
        whether that service can be arranged. Neither should be assumed to be part of a preparation
        package. Keep your confirmed inclusions with the booking details so you can refer to them later.
      </p>

      <h2>Describe the support you want in your own words</h2>
      <p>
        You do not need to choose a package name before making an enquiry. A useful starting
        message is: “I am looking for ERA preparation in Langford. I would like to discuss a
        private driving assessment and understand the preparation options afterwards. My preferred
        days are…” Add an official appointment date if you have one.
      </p>
      <p>
        If you are helping a parent or another family member, include their questions rather than
        guessing what they want from the session. Ask how they would like you involved in the
        booking conversation. The aim is a clear arrangement that the driver understands.
      </p>

      <h2>What an ERA package can promise</h2>
      <p>
        The useful commitment is the preparation service you agree with the school: its scope,
        schedule and inclusions. There is no guaranteed licensing outcome. The{" "}
        <a href={provincialEra}>Province explains that an ERA is not a pass-or-fail test</a>;
        RoadSafetyBC considers the assessment with other information when deciding about licensing.
        For an overview of the official process, read our{" "}
        <Link to={"/blog/" + guideSlug}>Victoria ERA preparation guide</Link>.
      </p>

      <h2>Talk to Shanaya&apos;s about an ERA assessment or package</h2>
      <p>
        <Link to="/contact">Contact our team</Link> to discuss your preparation goal and availability
        in Victoria or Langford. You can also view the <Link to={course}>ERA course page</Link>.
        Confirm the session details and meeting location with us before making travel arrangements.
      </p>
      <h2>Discuss your ERA package with the James Bay team</h2>
      <p>
        For Victoria enquiries, our <Link to="/locations/victoria-james-bay">James Bay branch</Link>{" "}
        is at <strong>503 Niagara St, Victoria, BC V8V 2G4</strong>. Mention James Bay and
        your preparation goal when contacting the school. If you are coordinating for a parent,
        use our <Link to="/blog/helping-parent-era-preparation-victoria">family booking checklist</Link>{" "}
        to keep the driver&apos;s preferences and the two appointment types clear.
      </p>
      <p>
        Published by Shanaya&apos;s Driving School. Official process references were checked
        November 30, 2026. Package arrangements are confirmed individually with the school.
      </p>
    </>
  ),
};
