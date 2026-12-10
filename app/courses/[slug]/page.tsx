import Link from "next/link";
import { Suspense, cache } from "react";
import { notFound } from "next/navigation";
import TrackViewItem from "@/components/TrackViewItem";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, TITLE_SUFFIX, plainText, clampDescription, fitTitle, breadcrumbLd, faqLd } from "@/lib/seo";
import { STATIC_COURSES } from "@/lib/staticCourses";
import { CATCH_ALL_SLUGS, courseRank } from "@/lib/courseOrder";
import { getCourse, getCourses, getDetailPagesCopy, getSiteSettings } from "@/lib/sanity";
import { resolveCourse } from "@/lib/staticCourses";
import EnrollButton from "@/components/EnrollButton";
import CoursePrice from "@/components/CoursePrice";
import ForceAudience from "@/components/ForceAudience";
import CourseCertificate from "@/components/CourseCertificate";
import CourseHeroMedia from "@/components/CourseHeroMedia";
import { vimeoId, vimeoThumbnail } from "@/lib/vimeo";
import TabcCertificate from "@/components/TabcCertificate";
import { StatePickerProvider, StateSelect, StateResults } from "@/components/StateCoursePicker";
import { getGroupPicker, resolveEnrollCourse } from "@/lib/enroll";
import "./course.css";

/**
 * Course pages that show their price on the first screen, above the Enroll
 * button. Started with California RBS, which Google Ads sends visitors to: an
 * ad visitor has to see the price without scrolling. Add a slug here to do the
 * same for another single-price course (state-picker courses have no single
 * price to show).
 */
const HERO_PRICE_SLUGS = new Set(["rbs"]);

/* Runs before first paint: when the visitor arrived on an ad price (the link
   carries ?promo=CODE, or this tab already has one remembered), hold the price
   back until CoursePrice has the LMS's figure — otherwise they would see the
   normal price first. Done with an injected <style> rather than a class on
   <html>, which React would report as a hydration mismatch. */
const AD_PROMO_FLAG =
  "try{if(/[?&]promo=/.test(location.search)||sessionStorage.getItem('t321.ad.promo.v1')){var s=document.createElement('style');s.textContent='.t321-mkt-course__price:not(.is-ready) .t321-mkt-course__price-amount{visibility:hidden}';document.head.appendChild(s)}}catch(e){}";

export async function generateStaticParams() {
  const courses = await getCourses();
  return courses.map((c) => ({ slug: c.slug }));
}

/**
 * Per-course overrides for the certificate section's chrome copy, keyed by
 * slug. On RBS the completion certificate is NOT the state certification —
 * training is only one step, so the shared "Your certificate / Issued
 * immediately" framing overpromises. The row VALUES still come from the
 * course document; only the labels around them change, and only for the
 * slugs listed here. Every other course keeps the shared Detail Pages copy.
 */
const CERT_SECTION_COPY: Record<
  string,
  {
    eyebrow: string;
    heading: string;
    deliveryLabel: string;
    validityLabel: string;
    acceptedLabel: string;
    extraRows?: Array<{ label: string; text: string }>;
    /** Shorter course name printed on the certificate preview itself. */
    certTitle?: string;
  }
> = {
  rbs: {
    eyebrow: "Your training completion",
    heading: "Course Completion Recorded Immediately",
    certTitle: "California RBS Training",
    deliveryLabel: "Train 321 Record",
    validityLabel: "ABC Reporting",
    acceptedLabel: "Next Steps",
    extraRows: [
      {
        label: "Certification",
        text: "Your official California Alcohol Server Certification is issued by California ABC after you pass the state exam."
      }
    ]
  }
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = resolveCourse(slug, await getCourse(slug));
  if (!course) return { title: "Course" };
  // Studio's SEO tab wins outright — an editor-written title is used verbatim
  // (no " — Train 321" suffix appended, so they control every character).
  // Otherwise derive both from the course itself. Summaries run long, so the
  // derived description is cut to what a search result shows; a course with
  // no summary or tagline still gets a real sentence rather than nothing.
  const description =
    course.seo?.metaDescription ||
    clampDescription(course.summary || course.tagline) ||
    `${course.title} — online, self-paced training from Train 321 with a certificate you can download as soon as you finish.`;
  // The derived title says what the page is — "Food Handler Card Online
  // Course" — unless the name already says course, or that would push the
  // result past ~60 characters, in which case the bare name goes out.
  const withKind = /course/i.test(course.title) ? course.title : `${course.title} Online Course`;
  const derivedTitle =
    withKind.length + TITLE_SUFFIX.length <= 60 ? withKind : fitTitle(course.title);
  return {
    title: course.seo?.metaTitle ? { absolute: course.seo.metaTitle } : derivedTitle,
    description,
    alternates: { canonical: `/courses/${slug}` },
    ...(course.seo?.noIndex ? { robots: { index: false, follow: true } } : {})
  };
}

/** Up to four other courses to link from the foot of a course page — same
    category first, so a food handler page points at food manager before HR. */
async function relatedCourses(current: { slug: string; category?: string }) {
  const sanity = await getCourses();
  const all = [
    ...sanity,
    ...Object.values(STATIC_COURSES).filter((s) => !sanity.some((c) => c.slug === s.slug))
  ].filter((c) => c.slug !== current.slug);
  const byRank = (a: { slug: string }, b: { slug: string }) => courseRank(a.slug) - courseRank(b.slug);
  const same = all
    .filter((c) => current.category && c.category === current.category && !CATCH_ALL_SLUGS.has(c.slug))
    .sort(byRank);
  const rest = all.filter((c) => !same.includes(c)).sort(byRank);
  return [...same, ...rest].slice(0, 4);
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [sanityCourse, copy, settings] = await Promise.all([getCourse(slug), getDetailPagesCopy(), getSiteSettings()]);
  // Fall back to a code-defined course (e.g. TABC) when Sanity has none for
  // this slug — same layout, no CMS document required. Sanity always wins if
  // it has one, so publishing a real doc later transparently takes over.
  const course = resolveCourse(slug, sanityCourse);
  if (!course) notFound();
  const related = await relatedCourses(course);

  const enrollBase = settings.enrollBaseUrl || "http://new-features.train321.com/#/enroll";
  const enrollHref = course.enrollUrl
    || (course.enrollId ? `${enrollBase}?add=${course.enrollId}&checkout=1` : enrollBase);

  // Everything commerce (the cart course, the LMS course group, the state
  // picker) streams in AFTER the page shell: the static content renders
  // instantly and the purchase widgets suspend behind skeletons until the
  // LMS answers. cache() dedupes the lookups so all four islands below
  // share ONE round-trip per render. An explicit enrollUrl override skips
  // the LMS entirely — that's an editor saying "send buyers here".
  // Hero visual. A Vimeo link/id in Studio turns the image slot into a player;
  // the course image, when there is one, becomes its poster. With a video but
  // no image we borrow Vimeo's own thumbnail rather than showing a blank frame.
  const heroVideoId = vimeoId(course.heroVideo);
  const heroVideoPoster =
    heroVideoId && !course.image ? await vimeoThumbnail(heroVideoId) : null;

  const skipLms = Boolean(course.enrollUrl);
  const lms = {
    enrollId: course.enrollId,
    skipLms,
    enrollHref,
    directEnroll: Boolean(course.directEnroll)
  };

  // Chrome copy with fallbacks.
  const crumbHome = copy?.courseCrumbHome || "Home";
  const crumbCourses = copy?.courseCrumbCourses || "Courses";
  const enrollLabel = copy?.courseEnrollLabel || "Enroll now";
  const browseLabel = copy?.courseBrowseLabel || "Browse all courses";
  const overviewEyebrow = copy?.courseOverviewEyebrow || "Course overview";
  const overviewHeading = course.overviewHeading || copy?.courseOverviewHeading || "What you'll get";
  const outcomesHeading = copy?.courseOutcomesHeading || "By the end, you'll be able to";
  const curriculumEyebrow = copy?.courseCurriculumEyebrow || "Curriculum";
  const curriculumHeading = copy?.courseCurriculumHeading || "Inside the course";
  const curriculumLedeTpl =
    copy?.courseCurriculumLedeTpl || "{n} modules — self-paced, with progress that saves automatically.";
  const curriculumLede = curriculumLedeTpl.replace("{n}", String(course.modules?.length || 0));
  // A slug listed in CERT_SECTION_COPY re-words this section; everyone else
  // gets the shared chrome copy exactly as before.
  const certCopy = CERT_SECTION_COPY[slug];
  const certEyebrow = certCopy?.eyebrow || copy?.courseCertEyebrow || "Your certificate";
  const certHeading = certCopy?.heading || copy?.courseCertHeading || "Official, instant, accepted";
  const certDeliveryLabel = certCopy?.deliveryLabel || copy?.courseCertDeliveryLabel || "Delivery";
  const certValidityLabel = certCopy?.validityLabel || copy?.courseCertValidityLabel || "Validity";
  const certAcceptedLabel = certCopy?.acceptedLabel || copy?.courseCertAcceptedLabel || "Accepted by";
  const faqEyebrow = copy?.courseFaqEyebrow || "FAQ";
  const faqHeading = copy?.courseFaqHeading || "Common questions";

  const cta = copy?.courseBottomCta;
  const ctaHeading = cta?.heading || "Ready to get your team certified?";
  const ctaLede =
    cta?.lede ||
    "Buy seats in under a minute. Invite learners by email or CSV. Track completion from a single dashboard.";
  const ctaPrimaryLabel = cta?.primaryCta?.label || "Enroll now";
  const ctaPrimaryHref = cta?.primaryCta?.to || enrollHref;
  const ctaSecondaryLabel = cta?.secondaryCta?.label || "See a demo";
  const ctaSecondaryHref = cta?.secondaryCta?.to || "/demo";

  // Course rich-result schema. Offers are only claimed when a real numeric
  // price exists; "custom pricing" courses stay offer-less rather than lying.
  const courseLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    // Blog posts point at this node by @id instead of restating the course.
    "@id": `${SITE_URL}/courses/${course.slug}#course`,
    name: course.title,
    description: plainText(course.summary || course.tagline),
    url: `${SITE_URL}/courses/${course.slug}`,
    ...(course.image ? { image: course.image } : {}),
    provider: { "@id": `${SITE_URL}/#organization` },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseWorkload: course.modules?.length ? `PT${course.modules.length}H` : "PT1H"
    },
    ...(typeof course.priceFrom === "number" && course.priceFrom > 0
      ? {
          offers: {
            "@type": "Offer",
            // Google's Course rich result requires the offer category.
            category: "Paid",
            price: course.priceFrom,
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: `${SITE_URL}/courses/${course.slug}`
          }
        }
      : {})
  };

  // The crumb trail is rendered below; this is the same trail for Google.
  const crumbsLd = breadcrumbLd([
    { name: crumbHome, path: "/" },
    { name: crumbCourses, path: "/courses" },
    { name: course.title, path: `/courses/${course.slug}` }
  ]);
  // Only the questions actually shown on the page are marked up.
  const faqsLd = faqLd(course.faqs);

  return (
    <article className="t321-mkt-course">
      <JsonLd data={courseLd} />
      <JsonLd data={crumbsLd} />
      {faqsLd && <JsonLd data={faqsLd} />}
      {/* Campaign pages can pin who the checkout is for (e.g. the RBS
          sign-up link always starts as an individual purchase). */}
      {course.forceAudience && <ForceAudience audience={course.forceAudience} />}
      {/* GA4 view_item. Keyed on enrollId so this page's view joins the same
          product as its add_to_cart and purchase; courses with no LMS id
          aren't purchasable, so there's nothing to attribute. */}
      {course.enrollId && (
        <TrackViewItem
          id={String(course.enrollId)}
          name={course.title}
          price={course.priceFrom ?? 0}
          category={course.category}
        />
      )}
      <StatePickerProvider>
      <section className="t321-mkt-course__hero">
        <div
          className={`t321-mkt-container t321-mkt-course__hero-grid${
            course.image || heroVideoId ? "" : " t321-mkt-course__hero-grid--solo"
          }`}
        >
          <div className="t321-mkt-course__hero-body">
            <div className="t321-mkt-course__crumbs">
              <Link href="/">{crumbHome}</Link>
              <i className="fas fa-angle-right" aria-hidden="true" />
              <Link href="/courses">{crumbCourses}</Link>
              <i className="fas fa-angle-right" aria-hidden="true" />
              <span>{course.title}</span>
            </div>
            <span className="t321-mkt-eyebrow">
              <i className={course.icon || "fas fa-book"} aria-hidden="true" />
              {course.eyebrow}
            </span>
            <h1 className="t321-mkt-h1">{course.title}</h1>
            <p className="t321-mkt-lede">{course.tagline}</p>
            {/* Grouped course → picking a state IS the primary action, so the
                picker sits here in the hero body rather than off in the price
                card. Ungrouped courses keep the enroll button and browse link, since
                they have nothing to choose. Streams in behind a skeleton
                shaped like the picker, the common case. */}
            <Suspense
              fallback={
                <div className="t321-mkt-course__pick" aria-hidden="true">
                  <span className="t321-skel t321-skel--label" style={{ display: "block" }} />
                  <span className="t321-skel t321-skel--select" style={{ display: "block" }} />
                </div>
              }
            >
              <HeroWidget
                {...lms}
                enrollLabel={enrollLabel}
                browseLabel={browseLabel}
                showPrice={HERO_PRICE_SLUGS.has(slug)}
              />
            </Suspense>
            {course.accreditations && course.accreditations.length > 0 && (
              <ul className="t321-mkt-course__accred">
                {course.accreditations.map((a) => (
                  <li key={a}>
                    <i className="fas fa-check-circle" aria-hidden="true" />
                    {a}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* The right column is purely Studio-managed media now — an image, a
              Vimeo video, or a video over the image. Neither set → no card at
              all (the hero goes full-width). The price/stats/cart block was
              removed; enrolling lives in the hero body on the left. */}
          {(course.image || heroVideoId) && (
            <aside
              className="t321-mkt-course__hero-card"
              aria-label={heroVideoId ? "Course video" : "Course image"}
            >
              <div className="t321-mkt-course__hero-media">
                <CourseHeroMedia
                  image={course.image}
                  videoId={heroVideoId}
                  videoPoster={heroVideoPoster || undefined}
                  title={course.title}
                />
              </div>
            </aside>
          )}
        </div>
      </section>

      <Suspense fallback={null}>
        <ResultsIsland {...lms} />
      </Suspense>

      <section className="t321-mkt-section">
        <div className="t321-mkt-container t321-mkt-course__two">
          <div>
            <span className="t321-mkt-eyebrow">{overviewEyebrow}</span>
            <h2 className="t321-mkt-h2">{overviewHeading}</h2>
            <p className="t321-mkt-course__summary">{course.summary}</p>
          </div>
          {course.outcomes && (
            <div className="t321-mkt-course__outcomes">
              <h3 className="t321-mkt-h3">{outcomesHeading}</h3>
              <ul>
                {course.outcomes.map((o, i) => (
                  <li key={i}>
                    <i className="fas fa-check" aria-hidden="true" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* An empty array is truthy, which rendered a "Curriculum" block
          announcing "0 modules" on entries that have none — the service
          pages (Licensing, White-Label) in particular. */}
      {course.modules && course.modules.length > 0 && (
        <section className="t321-mkt-section t321-mkt-section--sunk">
          <div className="t321-mkt-container">
            <div className="t321-mkt-section__head">
              <span className="t321-mkt-eyebrow">{curriculumEyebrow}</span>
              <h2 className="t321-mkt-h2">{curriculumHeading}</h2>
              <p className="t321-mkt-lede">{curriculumLede}</p>
            </div>
            <ol className="t321-mkt-course__modules">
              {course.modules.map((m, i) => (
                <li key={m.title}>
                  <span className="t321-mkt-course__mod-num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="t321-mkt-course__mod-body">
                    <strong>{m.title}</strong>
                    <span>{m.duration}</span>
                  </div>
                  <i className="fas fa-play-circle t321-mkt-course__mod-icon" aria-hidden="true" />
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {course.certificate && (
        <section className="t321-mkt-section">
          <div className="t321-mkt-container t321-mkt-course__cert">
            <div className="t321-mkt-course__cert-visual">
              {course.certificateVariant === "tabc" ? (
                <TabcCertificate />
              ) : (
                <CourseCertificate
                  courseTitle={certCopy?.certTitle || course.title}
                  showExpiration={!course.certificate.hideExpiration}
                />
              )}
            </div>
            <div>
              <span className="t321-mkt-eyebrow">{certEyebrow}</span>
              <h2 className="t321-mkt-h2">{certHeading}</h2>
              <dl className="t321-mkt-course__cert-dl">
                <div><dt>{certDeliveryLabel}</dt><dd>{course.certificate.delivery}</dd></div>
                <div><dt>{certValidityLabel}</dt><dd>{course.certificate.validity}</dd></div>
                <div><dt>{certAcceptedLabel}</dt><dd>{course.certificate.accepted}</dd></div>
                {certCopy?.extraRows?.map((row) => (
                  <div key={row.label}><dt>{row.label}</dt><dd>{row.text}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      )}

      {course.faqs && course.faqs.length > 0 && (
        <section className="t321-mkt-section t321-mkt-section--sunk">
          <div className="t321-mkt-container t321-mkt-course__faqs">
            <div className="t321-mkt-section__head">
              <span className="t321-mkt-eyebrow">{faqEyebrow}</span>
              <h2 className="t321-mkt-h2">{faqHeading}</h2>
            </div>
            {course.faqs.map((f, i) => (
              <details key={i} className="t321-mkt-course__faq">
                <summary>
                  <span>{f.q}</span>
                  <i className="fas fa-plus" aria-hidden="true" />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="t321-mkt-section">
          <div className="t321-mkt-container">
            <div className="t321-mkt-section__head">
              <span className="t321-mkt-eyebrow">Keep going</span>
              <h2 className="t321-mkt-h2">Related courses</h2>
            </div>
            <ul className="t321-mkt-course__related">
              {related.map((c) => (
                <li key={c.slug}>
                  <Link href={`/courses/${c.slug}`} className="t321-mkt-card t321-mkt-card--hover">
                    <span className="t321-mkt-course__related-icon" aria-hidden="true">
                      <i className={c.icon || "fas fa-book"} />
                    </span>
                    <strong>{c.title}</strong>
                    {c.tagline && <span>{c.tagline}</span>}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="t321-mkt-course__related-all">
              <Link href="/courses">See all courses</Link>
            </p>
          </div>
        </section>
      )}

      <section className="t321-mkt-section t321-mkt-section--ink">
        <div className="t321-mkt-container t321-mkt-course__cta-band">
          <div>
            <h2 className="t321-mkt-h2">{ctaHeading}</h2>
            <p className="t321-mkt-lede">{ctaLede}</p>
          </div>
          <div className="t321-mkt-course__cta-band-actions">
            <Suspense fallback={<span className="t321-skel t321-skel--btn" aria-hidden="true" />}>
              <BuyCta {...lms} fallbackHref={ctaPrimaryHref} label={ctaPrimaryLabel} className="t321-mkt-btn t321-mkt-btn--accent t321-mkt-btn--lg" />
            </Suspense>
            <Link href={ctaSecondaryHref} className="t321-mkt-btn t321-mkt-btn--ghost t321-mkt-btn--lg">
              {ctaSecondaryLabel}
            </Link>
          </div>
        </div>
      </section>
      </StatePickerProvider>
    </article>
  );
}

/* ── Streaming commerce islands ─────────────────────────
   The page shell renders instantly; these suspend behind skeletons while
   the LMS answers. cache() scopes dedupe to the render, so the four
   islands cost one resolveEnrollCourse + one getGroupPicker between them. */

const cachedCourse = cache((enrollId?: string) => resolveEnrollCourse(enrollId));
const cachedPicker = cache((enrollId?: string) => getGroupPicker(enrollId));

type LmsProps = {
  enrollId?: string;
  skipLms: boolean;
  enrollHref: string;
  /** Sell this course directly even when its LMS course sits in a group —
      no choose-your-state picker (single-state landing pages). */
  directEnroll?: boolean;
};

async function lookup({ enrollId, skipLms, directEnroll }: LmsProps) {
  if (skipLms) return { cartCourse: null, picker: null };
  const [cartCourse, picker] = await Promise.all([
    cachedCourse(enrollId),
    directEnroll ? null : cachedPicker(enrollId)
  ]);
  return { cartCourse, picker };
}

/** Hero / bottom-band buy button: anchors to the state picker for grouped
    courses, buys the single course inline otherwise. */
async function BuyCta(
  props: LmsProps & { label: string; className: string; fallbackHref?: string }
) {
  const { cartCourse, picker } = await lookup(props);
  const grouped = Boolean(picker);
  return (
    <EnrollButton
      href={grouped ? "#choose-your-state" : props.fallbackHref || props.enrollHref}
      label={props.label}
      className={props.className}
      course={grouped ? null : cartCourse}
      mode="buy"
    />
  );
}

/** The hero body's primary action. A grouped course leads with the state
    picker — nothing can be bought until a state is chosen, so the dropdown
    replaces the enroll button and browse link entirely. */
async function HeroWidget(
  props: LmsProps & { enrollLabel: string; browseLabel: string; showPrice?: boolean }
) {
  const { cartCourse, picker } = await lookup(props);

  if (picker && picker.states.length > 0) {
    return (
      <div className="t321-mkt-course__pick">
        <StateSelect picker={picker} variant="hero" />
      </div>
    );
  }

  // Ungrouped course — nothing to choose: one Enroll button, with a quiet
  // link to the catalog under it so it doesn't compete with the purchase. The
  // states list is now every state rather than only the tagged ones, so the
  // length guard above is a safety net, not a case we expect to hit.
  const priced = props.showPrice && !picker && cartCourse && cartCourse.price > 0;
  return (
    <>
      {priced && (
        <>
          <script dangerouslySetInnerHTML={{ __html: AD_PROMO_FLAG }} />
          <CoursePrice
            courseId={cartCourse.id}
            listPrice={cartCourse.price}
            isSeatBased={cartCourse.isSeatBased}
          />
        </>
      )}
      <div className="t321-mkt-course__cta">
        <EnrollButton
          href={picker ? "#choose-your-state" : props.enrollHref}
          label={props.enrollLabel}
          className="t321-mkt-btn t321-mkt-btn--accent t321-mkt-btn--lg"
          course={picker ? null : cartCourse}
          mode="buy"
        />
        <Link href="/catalog" className="t321-mkt-course__browse">
          {props.browseLabel}
        </Link>
      </div>
    </>
  );
}

/** The per-state results + cross-sell section (only for grouped courses). */
async function ResultsIsland(props: LmsProps) {
  const { picker } = await lookup(props);
  return picker ? <StateResults picker={picker} /> : null;
}
