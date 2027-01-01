import { useCartEdit } from "@/hooks/useCartEdit";
import { useProductSelection } from "@/hooks/useProductSelection";
import { selectionHref } from "@/lib/bookingNavigation";
import RoadTestEnquiry from "@/components/RoadTestEnquiry";
import { useRoadTestSelection } from "@/hooks/useRoadTestSelection";
import { formatCad, isRoadTestService, roadTestQuote, roadTestServices, type RoadTestServiceId } from "@/lib/roadTestBooking";
import EraCourseContent, { EraCourseActions } from "@/components/EraCourseContent";
import { eraCourseContent } from "@/data/eraCourseContent";
import { useEffect, useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useCart } from "@/components/cart/CartProvider";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import {
  ADD_ON_LESSON_DURATION_MINUTES,
  createCourseLocationPricing,
  formatCourseAddOnLessonSummary,
  formatCourseLessonDuration,
  formatCoursePrice,
  getCourseAddOnLessonPrice,
  getCourseAddOnLessonTotal,
  getCourseMaxAddOnLessonCount,
  getDefaultCourseLessonDuration,
  isCourseAddOnLessonSelectable,
  isCourseLessonDurationSelectable,
} from "@/data/coursePricing";
import { courseModulesById } from "@/data/courseModules";
import { packageCatalog } from "@/data/packageCatalog";
import type { LessonDurationMinutes } from "@/data/productTypes";
import { usePublicCourses } from "@/hooks/usePublicCourses";
import { useToast } from "@/hooks/use-toast";
import { officeLocation, serviceLocations, serviceLocationsById, roadTestLocationOptions } from "@/data/serviceLocations";
import { clearCheckoutPaymentSession } from "@/lib/checkoutPaymentSession";
import { sanitizeCartEntryCustomization } from "@/lib/cart";
import { buildCustomClassCustomization, readCustomClassPlan, writeCustomClassPlan } from "@/lib/customClassPlan";
import NotFound from "@/pages/NotFound";

const CUSTOM_CLASS_COURSE_ID = "make-your-own-class";
const MIN_CUSTOM_CLASS_COUNT = 1;
const MAX_CUSTOM_CLASS_COUNT = 12;

const CourseProductPage = () => {
  const { slug } = useParams();
  const cartEdit = useCartEdit("course", slug ?? "");
  const navigate = useNavigate();
  const { addCourse } = useCart();
  const { toast } = useToast();
  const coursesQuery = usePublicCourses();
  const courses = coursesQuery.data;
  const courseById = useMemo(
    () => Object.fromEntries(courses.map((course) => [course.id, course])) as Record<string, (typeof courses)[number]>,
    [courses],
  );
  const course = slug ? courseById[slug] : undefined;
  const selection = useProductSelection(`course:${slug ?? ""}`);
  const { location: selectedLocationId, setLocation: setSelectedLocationId, quantity: selectedClassCount, setQuantity: setSelectedClassCount, duration: selectedLessonDurationOverride, setDuration: setSelectedLessonDurationOverride, lessons: selectedAddOnLessonCount, setLessons: setSelectedAddOnLessonCount } = selection;
  const [learningObjective, setLearningObjective] = useState(() => cartEdit.original?.customization?.learningObjective ?? readCustomClassPlan(slug ?? "", selectedLocationId)?.learningObjective ?? "");
  useEffect(() => { if (cartEdit.isEditing) return; setLearningObjective(readCustomClassPlan(slug ?? "", selectedLocationId)?.learningObjective ?? ""); }, [slug, selectedLocationId, cartEdit.isEditing]);

  const roadSelection = useRoadTestSelection(slug ?? "");
  const isRoadCourse = isRoadTestService(slug ?? "");
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryService, setEnquiryService] = useState<RoadTestServiceId | "">(isRoadTestService(slug ?? "") ? slug as RoadTestServiceId : "");
  useEffect(() => { if (slug && isRoadTestService(slug)) setEnquiryService(slug); }, [slug]);

  if (!course) {
    return <NotFound />;
  }

  const isCustomClassCourse = course.id === CUSTOM_CLASS_COURSE_ID;
  const canSelectLessonDuration = isCourseLessonDurationSelectable(course);
  const canAddLessons = isCourseAddOnLessonSelectable(course);
  const maxAddOnLessonCount = getCourseMaxAddOnLessonCount(course);
  const addOnLessonCount = canAddLessons ? (isRoadCourse ? roadSelection.addOnLessonCount : selectedAddOnLessonCount) : 0;
  const addOnLessonPrice = getCourseAddOnLessonPrice(course);
  const addOnLessonTotal = getCourseAddOnLessonTotal(course, addOnLessonCount);
  const addOnLessonSummary = formatCourseAddOnLessonSummary(course, addOnLessonCount);
  const selectedLessonDuration = canSelectLessonDuration
    ? (isRoadCourse ? roadSelection.duration : selectedLessonDurationOverride) ?? getDefaultCourseLessonDuration(course)
    : undefined;
  const pricingMap = createCourseLocationPricing(course, selectedLessonDuration, addOnLessonCount);
  const basePricingMap = createCourseLocationPricing(course, selectedLessonDuration);
  const locationId = isRoadCourse ? roadSelection.locationId : selectedLocationId;
  const knownLocation = Object.prototype.hasOwnProperty.call(serviceLocationsById, locationId) ? serviceLocationsById[locationId] : undefined;
  const selectedLocation = knownLocation ?? { id: locationId, name: locationId === "saanich" ? "Saanich" : "Select your area" };
  const quote = isRoadTestService(course.id) ? roadTestQuote(course.id, locationId, selectedLessonDuration, addOnLessonCount) : null;
  const pricing = knownLocation ? (quote ? { ...pricingMap[knownLocation.pricingTier], amount: quote.subtotal, label: `${formatCad(quote.subtotal)} + GST`, note: `GST: ${formatCad(quote.estimatedTaxes)}. Total including GST: ${formatCad(quote.total)}. Availability and pickup arrangements are confirmed before booking.` } : pricingMap[knownLocation.pricingTier]) : null;
  const basePricing = knownLocation ? basePricingMap[knownLocation.pricingTier] : null;
  const outlineSections = courseModulesById[course.id] ?? [];
  const totalCustomClassEstimate = (pricing?.amount ?? 0) * selectedClassCount;
  const customClassCustomization = isCustomClassCourse
    ? buildCustomClassCustomization(learningObjective, selectedLessonDuration)
    : undefined;
  const courseCustomization = sanitizeCartEntryCustomization({
    lessonDurationMinutes: selectedLessonDuration,
    ...(canAddLessons ? { addOnLessonCount } : {}),
    ...(isCustomClassCourse ? { learningObjective } : {}),
  });
  const lessonDurationLabel = [formatCourseLessonDuration(course, selectedLessonDuration), addOnLessonSummary]
    .filter(Boolean)
    .join(" + ");

  const updateAddOnLessonCount = (nextCount: number) => {
    (isRoadCourse ? roadSelection.setAddOnLessonCount : setSelectedAddOnLessonCount)(
      Math.min(maxAddOnLessonCount, Math.max(0, Number.isFinite(nextCount) ? Math.floor(nextCount) : 0)),
    );
  };

  const updateSelectedClassCount = (nextCount: number) => {
    const normalizedCount = Math.min(
      MAX_CUSTOM_CLASS_COUNT,
      Math.max(MIN_CUSTOM_CLASS_COUNT, Number.isFinite(nextCount) ? Math.floor(nextCount) : MIN_CUSTOM_CLASS_COUNT),
    );

    setSelectedClassCount(normalizedCount);
  };

  const rememberCustomClassPlan = () => {
    if (!isCustomClassCourse) {
      return;
    }

    writeCustomClassPlan({
      courseId: course.id,
      locationId: selectedLocation.id,
      quantity: selectedClassCount,
      lessonDurationMinutes: selectedLessonDuration,
      learningObjective,
    });
  };

  const handleAddToCart = () => {
    if (!knownLocation) { setEnquiryOpen(true); return; }
    if (cartEdit.isEditing) { cartEdit.save({ locationId: selectedLocation.id, quantity: selectedClassCount, customization: { ...cartEdit.original?.customization, ...(isCustomClassCourse ? customClassCustomization : courseCustomization) } }); return; }
    clearCheckoutPaymentSession();
    rememberCustomClassPlan();
    addCourse({
      courseId: course.id,
      locationId: selectedLocation.id,
      quantity: isCustomClassCourse ? selectedClassCount : undefined,
      customization: { ...cartEdit.original?.customization, ...(isCustomClassCourse ? customClassCustomization : courseCustomization) },
    });
    toast({
      title: "Course added to cart",
      description: isCustomClassCourse
        ? `${selectedClassCount} custom ${selectedClassCount === 1 ? "class was" : "classes were"} added for ${selectedLocation.name}.`
        : addOnLessonSummary
          ? `${course.title} with ${addOnLessonSummary} was added for ${selectedLocation.name}.`
          : `${course.title} was added for ${selectedLocation.name}.`,
    });
  };
  const handleBuyNow = () => {
    if (!knownLocation) { setEnquiryOpen(true); return; }
    if (cartEdit.isEditing) { cartEdit.save({ locationId: selectedLocation.id, quantity: selectedClassCount, customization: { ...cartEdit.original?.customization, ...(isCustomClassCourse ? customClassCustomization : courseCustomization) } }); return; }
    clearCheckoutPaymentSession();
    rememberCustomClassPlan();
    const searchParams = new URLSearchParams({
      course: course.id,
      location: selectedLocation.id,
    });

    searchParams.set("quantity", String(selectedClassCount));

    if (selectedLessonDuration) {
      searchParams.set("duration", String(selectedLessonDuration));
    }

    if (addOnLessonCount > 0) {
      searchParams.set("lessons", String(addOnLessonCount));
    }

    navigate(`/checkout?${searchParams.toString()}`);
  };
  const relatedCourses = courses
    .filter((candidate) => candidate.id !== course.id)
    .map((candidate) => {
      const sharedTags = candidate.quizTags.filter((tag) => course.quizTags.includes(tag)).length;
      const sameLevelScore = candidate.level === course.level ? 2 : 0;
      return {
        course: candidate,
        score: sharedTags + sameLevelScore,
      };
    })
    .sort((left, right) => right.score - left.score || left.course.title.localeCompare(right.course.title))
    .slice(0, 3)
    .map(({ course: candidate }) => candidate);
  const pairedPackages = packageCatalog
    .filter((pkg) => pkg.includedCourseIds.includes(course.id))
    .slice(0, 3)
    .map((pkg) => ({
      id: pkg.id,
      title: pkg.title,
      description: pkg.description,
      href: selectionHref(`/packages/${pkg.id}`, { location: selectedLocation.id }),
      meta: `${pkg.includedCourseIds.length} course items`,
    }));
  const browsePackages =
    pairedPackages.length > 0
      ? pairedPackages
      : packageCatalog.slice(0, 3).map((pkg) => ({
          id: pkg.id,
          title: pkg.title,
          description: pkg.description,
          href: selectionHref(`/packages/${pkg.id}`, { location: selectedLocation.id }),
          meta: `${pkg.includedCourseIds.length} course items`,
        }));

  const outcomes = [
    `Build stronger ${course.highlights[0]?.toLowerCase() ?? "driving habits"} with guided repetition and instructor feedback.`,
    `Use ${course.title.toLowerCase()} to improve confidence in the exact situations that are slowing progress down.`,
    `Finish the course with a clearer next-step plan for practice, test preparation, or further skill-building.`,
  ];

  const isEraCourse = course.id === "seniors-driving-course";

  return (
    <>
    <ProductDetailTemplate
      eyebrow="Course detail"
      title={isEraCourse ? eraCourseContent.title : course.title}
      description={isEraCourse ? eraCourseContent.summary : course.description}
      backgroundImage={isEraCourse ? eraCourseContent.heroImage : course.image}
      overviewTitle={isEraCourse ? "Your ERA preparation plan" : undefined}
      heroActions={isEraCourse ? <EraCourseActions /> : isRoadCourse ? <button type="button" onClick={() => setEnquiryOpen(true)} className="min-h-12 rounded-full bg-[#C91F24] px-6 py-3 font-bold text-white">{roadTestServices.find(s => s.id === course.id)?.action}</button> : undefined}
      beforeRelatedContent={isEraCourse ? <EraCourseContent /> : undefined}
      heroImagePosition="center 38%"
      sectionLabel="Course"
      detailLabel={isRoadCourse ? lessonDurationLabel : course.detail}
      levelLabel={isEraCourse ? "ERA preparation" : course.level}
      formatLabel={course.deliveryFormat}
      highlights={course.highlights}
      outlineSections={outlineSections}
      outcomes={isEraCourse ? ["Understand the main ERA stages and practise the areas you need to refresh.", "Discuss your progress after each drive, with a written report available when needed.", "Plan a full mock ERA with your instructor before the official assessment."] : outcomes}
      stats={[
        { label: "Course level", value: course.level },
        { label: canAddLessons ? "Package includes" : "Lesson duration", value: lessonDurationLabel },
      ]}
      locationOptions={isRoadCourse ? roadTestLocationOptions : serviceLocations}
      selectedLocationId={selectedLocation.id}
      onLocationChange={isRoadCourse ? roadSelection.setLocationId : setSelectedLocationId}
      pricing={pricing}
      priceUnavailableMessage={locationId === "saanich" ? "Request a Saanich quote. We’ll confirm the price, pickup arrangements and availability before you book." : "Select your area to see your quote. You can also enquire without paying."}
      enquiryAction={isRoadCourse && knownLocation ? <button type="button" onClick={() => setEnquiryOpen(true)} className="min-h-12 font-bold text-[#1d52a1] underline underline-offset-4">{roadTestServices.find(s => s.id === course.id)?.action} — no payment to enquire</button> : undefined}
      selectedLocation={selectedLocation}
      lessonDurationSelector={
        canSelectLessonDuration ? (
          <div>
            <p className="text-sm font-bold text-slate-700">Class duration</p>
            <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Class duration">
              {([60, 90] as const).map((duration) => {
                const isSelected = selectedLessonDuration === duration;

                return (
                  <button
                    key={duration}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => isRoadCourse ? roadSelection.setDuration(duration) : setSelectedLessonDurationOverride(duration)}
                    className={`rounded-2xl border px-4 py-3 text-sm font-black transition-colors ${
                      isSelected
                        ? "border-[#1d52a1] bg-[#1d52a1]/10 text-[#1d52a1]"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#1d52a1]/40 hover:text-[#1d52a1]"
                    }`}
                  >
                    {duration}-minute class
                    {isRoadTestService(course.id) && roadTestQuote(course.id, locationId, duration) && <span className="mt-1 block text-xs">{formatCad(roadTestQuote(course.id, locationId, duration)!.subtotal)} + GST</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ) : undefined
      }
      purchaseConfigurator={
        isCustomClassCourse ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-slate-900">Choose classes and learning objective</h3>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-black text-slate-900">Number of classes</p>
                </div>

                <div className="inline-flex items-center self-start rounded-full bg-white px-1 py-1 shadow-[inset_0_0_0_1px_rgba(226,232,240,1)] sm:self-auto">
                  <button
                    type="button"
                    onClick={() => updateSelectedClassCount(selectedClassCount - 1)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#1d52a1]"
                    aria-label="Decrease custom class count"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[3rem] text-center text-sm font-black text-slate-900">
                    {selectedClassCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateSelectedClassCount(selectedClassCount + 1)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#1d52a1]"
                    aria-label="Increase custom class count"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
                <span className="text-sm font-semibold text-slate-600">Estimated total before tax</span>
                <span className="text-xl font-black text-slate-900">
                  {formatCoursePrice(totalCustomClassEstimate)}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <label className="block">
                <span className="text-sm font-black text-slate-900">
                  Learning objective <span className="font-semibold text-slate-500">(optional)</span>
                </span>
                <textarea
                  value={learningObjective}
                  onChange={(event) => setLearningObjective(event.target.value)}
                  placeholder="Write what you want to learn or improve"
                  maxLength={500}
                  rows={3}
                  className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-[#1d52a1]"
                />
              </label>
            </div>
          </section>
        ) : canAddLessons && pricing && basePricing ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-5">
            <h3 className="text-xl font-black text-slate-900">Add practice lessons</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              The base package covers road test preparation and the rental car. Add{" "}
              {ADD_ON_LESSON_DURATION_MINUTES}-minute lessons if you want extra practice before test day.
            </p>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-black text-slate-900">Number of lessons</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {formatCoursePrice(addOnLessonPrice)} per {ADD_ON_LESSON_DURATION_MINUTES}-minute lesson
                  </p>
                </div>

                <div className="inline-flex items-center self-start rounded-full bg-white px-1 py-1 shadow-[inset_0_0_0_1px_rgba(226,232,240,1)] sm:self-auto">
                  <button
                    type="button"
                    onClick={() => updateAddOnLessonCount(addOnLessonCount - 1)}
                    disabled={addOnLessonCount === 0}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#1d52a1] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-slate-600"
                    aria-label="Remove one practice lesson"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[3rem] text-center text-sm font-black text-slate-900">
                    {addOnLessonCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateAddOnLessonCount(addOnLessonCount + 1)}
                    disabled={addOnLessonCount >= maxAddOnLessonCount}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#1d52a1] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-slate-600"
                    aria-label="Add one practice lesson"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-semibold text-slate-600">Base package</dt>
                  <dd className="font-bold text-slate-900">{formatCoursePrice(basePricing.amount)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-semibold text-slate-600">
                    Practice lessons{" "}
                    {addOnLessonCount > 0 ? `(${addOnLessonCount} x ${formatCoursePrice(addOnLessonPrice)})` : ""}
                  </dt>
                  <dd className="font-bold text-slate-900">{formatCoursePrice(addOnLessonTotal)}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
                <span className="text-sm font-semibold text-slate-600">Total before tax</span>
                <span className="text-xl font-black text-slate-900">{formatCoursePrice(pricing.amount)}</span>
              </div>
            </div>
          </section>
        ) : null
      }
      itemsSectionEyebrow="Pair"
      itemsSectionTitle="Courses that pair well with this one"
      itemsSectionDescription={isEraCourse ? "Explore related lessons with your instructor if your preparation plan would benefit from extra practice." : "Explore related lessons and choose the support that fits your goals."}
      items={relatedCourses.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        meta: `${item.level} | ${item.detail}`,
        href: selectionHref(`/courses/${item.id}`, { location: selectedLocation.id }),
      }))}
      browseSectionTitle="Packages that include this course"
      browseItems={browsePackages}
      primaryCta={{
        label: cartEdit.isEditing ? cartEdit.label : isRoadCourse && !knownLocation ? "Request availability and quote" : "Buy now",
        onClick: handleBuyNow,
      }}
      secondaryCta={{
        label: cartEdit.isEditing ? cartEdit.label : "Add to cart",
        onClick: !isRoadCourse || knownLocation ? handleAddToCart : undefined,
      }}
    />
    {isRoadCourse && <RoadTestEnquiry sourcePage={`/courses/${course.id}/`} landingPageId="road-test" formLocation="popup" service={enquiryService} onServiceChange={setEnquiryService} locationId={locationId} open={enquiryOpen} onOpenChange={setEnquiryOpen} />}
    </>
  );
};

export default CourseProductPage;
