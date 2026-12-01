import { Link } from "react-router-dom";
import type { BlogPostData } from "./blogPosts";

const programme = "https://icbc.com/road-safety/sharing/pedestrian-safety";
const form = "https://onlinebusiness.icbc.com/eforms/dotcom/jsp/GEN532.jsp";
const coordinators = "https://www.icbc.com/assets/en/1Fg1IwHFm6y2i6GIpB4sKM/icbc-road-safety-coordinators.pdf";

export const icbcReflectorsPost: BlogPostData = {
  slug: "free-icbc-reflectors-victoria-schools",
  title: "Free ICBC Reflectors: How Victoria Schools Can Request Them",
  seoTitle: "Free ICBC Reflectors: Requests for Victoria Schools",
  description: "B.C. schools can request free ICBC reflectors until January 31, 2027, while supplies last. Check eligibility, the official form and what to prepare.",
  heroImage: "/landing/road-test-prep-victoria.webp",
  heroImageAlt: "Street scene outside Victoria's Steamship Terminal building.",
  heroImageWidth: 1600,
  heroImageHeight: 1172,
  author: "Shanaya's Driving School",
  date: "December 1, 2026",
  datePublished: "2026-12-01",
  dateModified: "2026-12-01",
  readTime: "3 min read",
  category: "Community Safety",
  relatedSlugs: ["lets-get-visible-greater-victoria-driver-pedestrian-checklist", "project-red-ribbon-sober-driving-pledge-victoria"],
  faqs: [
    {
      question: "When does the ICBC school reflector request window close?",
      answer: "The announced window is November 9, 2026 to January 31, 2027, while supplies last. Check ICBC's current programme page before requesting.",
    },
    {
      question: "Can a parent use the school request form for their own child?",
      answer: "The form is reserved for requests on behalf of schools. Ask your school about its request, or use ICBC's coordinator directory for individual and community enquiries.",
    },
  ],
  content: (
    <>
      <p>
        <strong>Victoria and Westshore schools can request free ICBC safety reflectors for K–12 students</strong> through the province-wide school programme.
        The announced request window is <strong>November 9, 2026 to January 31, 2027, while supplies last</strong>.
        Start with ICBC&apos;s <a href={programme} target="_blank" rel="noopener noreferrer">programme information</a> and follow its official request link.
      </p>
      <p>
        ICBC announced the initiative in its <a href="https://icbc.com/about-icbc/newsroom/2026-11-12-reflectors" target="_blank" rel="noopener noreferrer">November 12 school-visibility update</a>.
        This guide from Shanaya&apos;s Driving School helps local school staff and families find the appropriate enquiry route.
      </p>
      <p className="text-sm text-slate-600">Programme and request form checked December 1, 2026. Availability remains subject to ICBC&apos;s supplies.</p>

      <h2>Who should make the request?</h2>
      <p>
        ICBC permits one request per school and describes an allocation of one reflector per student, subject to availability.
        Coordinate with the school office before anyone submits another request.
      </p>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200">
        <table style={{ minWidth: 0 }}>
          <caption>Choose the right enquiry route</caption>
          <thead><tr><th scope="col" style={{ width: "34%" }}>Your role</th><th scope="col">Next step</th></tr></thead>
          <tbody>
            <tr><th scope="row">School representative</th><td>Coordinate one school request through ICBC&apos;s form.</td></tr>
            <tr><th scope="row">Parent or caregiver</th><td>Ask the school whether a request is already being organised. Use the coordinator contact route for a separate enquiry.</td></tr>
            <tr><th scope="row">Community organisation</th><td>Contact the local ICBC coordinator about resources rather than submitting as a school.</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Prepare the school&apos;s details</h2>
      <p>The <a href={form} target="_blank" rel="noopener noreferrer">official ICBC reflector form</a> asks for:</p>
      <ul>
        <li>The school name and confirmation that you represent it.</li>
        <li>Your name, role and email address.</li>
        <li>A shipping recipient, address and contact phone number.</li>
        <li>The number of packs requested; each pack contains 100 reflectors.</li>
        <li>A confirmation that the details are accurate and the reflectors are for safety purposes.</li>
      </ul>
      <p>
        The form calculates the total quantity and provides space for optional notes. Check the school&apos;s student count with the office
        before entering a quantity. If pack sizes raise a question about your request, ask ICBC rather than submitting duplicate forms.
      </p>

      <h2>Organise the request without duplicating work</h2>
      <ol>
        <li><strong>Choose one contact.</strong> Decide who will check whether a request already exists and handle any follow-up.</li>
        <li><strong>Confirm the delivery details.</strong> Ask which school entrance or office should receive the package, especially around holiday closures.</li>
        <li><strong>Review before submitting.</strong> Check the spelling of the email, postal code and shipping recipient.</li>
        <li><strong>Keep a record.</strong> Save the request details and any confirmation ICBC provides so another staff member can follow up if needed.</li>
      </ol>
      <p>
        Treat a planned classroom distribution date as provisional until the school has the reflectors.
        The request window does not establish a delivery date or guarantee that stock remains available.
      </p>

      <h2>A message parents can send to their school</h2>
      <p>Adapt this suggested enquiry for your school office or parent advisory council:</p>
      <blockquote>
        Has our school already arranged an ICBC reflector request? If not, could a school representative check the programme and coordinate it?
        I can help share the school&apos;s confirmed distribution information with families.
      </blockquote>
      <p>
        This keeps the request with the school and gives parents a useful supporting role.
        Avoid announcing a collection date or asking families to make separate school requests before staff have confirmed the arrangements.
      </p>

      <h2>Where Victoria and Westshore residents can ask questions</h2>
      <p>
        Use ICBC&apos;s <a href={coordinators} target="_blank" rel="noopener noreferrer">Road Safety &amp; Community Coordinator directory</a>.
        Its Vancouver Island section includes a contact covering Victoria, Langford, Colwood and neighbouring communities.
        Contact details can change, so use the current directory when making an enquiry.
      </p>
      <p>
        This is ICBC&apos;s programme; requests and availability enquiries go to ICBC.
        For related reading, see our <Link to="/blog/lets-get-visible-greater-victoria-driver-pedestrian-checklist">Greater Victoria visibility article</Link> and{' '}
        <Link to="/blog/project-red-ribbon-sober-driving-pledge-victoria">December holiday transport-planning guide</Link>.
      </p>
    </>
  ),
};
