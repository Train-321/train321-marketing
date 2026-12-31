"use client";

// /v5 homepage root. Owns the audience (mirrored into the cart, like the
// canonical home page does) and wraps everything in the finder provider so
// the hero bar, accordion, explorer and closing CTA share one selection.

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { Course, FaqGroup, HomePage as HomePageDoc, Testimonial, TrustLogo } from "@/lib/sanity";
import { useCart } from "@/components/cart/CartContext";
import { FinderV5Provider, type FinderMarketplace } from "./FinderContext";
import HeroV5, { type Audience } from "./HeroV5";
import TrustStrip from "./TrustStrip";
import PillarsV5 from "./PillarsV5";
import CourseExplorer from "./CourseExplorer";
import PopularRail from "./PopularRail";
import StatsBand from "./StatsBand";
import RolesMarquee from "./RolesMarquee";
import TeamsSplit from "./TeamsSplit";
import HowItWorks from "./HowItWorks";
import TestimonialsV5 from "./TestimonialsV5";
import FaqV5 from "./FaqV5";
import FinalCta from "./FinalCta";
import { useHalloween } from "./halloween/event";
import HalloweenBar from "./halloween/HalloweenBar";
import HalloweenDecor from "./halloween/HalloweenDecor";
import "./v5.css";
import "./halloween/halloween.css";
import { useFall } from "./fall/event";
import FallBar from "./fall/FallBar";
import FallDecor from "./fall/FallDecor";
import FallPageLeaves from "./fall/FallPageLeaves";
import FallSaleCard from "./fall/FallSaleCard";
import FallPanelVine from "./fall/FallPanelVine";
import "./fall/fall.css";
import HomeHolidayBar, {
  HomeChristmasDecor,
  HomeChristmasListDecor,
  HomeChristmasPanelDecor,
  HomeChristmasSections,
  HomeSnowfall
} from "./HomeHoliday";
import { useHolidayParam } from "@/components/holiday/HolidayKit";
import { newYearFor, type RbsHoliday } from "@/components/holiday/holiday";
import { useChristmas2 } from "./christmas2/event";
import { C2Bar, C2HeroDecor, C2PanelDecor, C2PanelHangs, C2SaleCard, C2Sections } from "./christmas2/Christmas2";

// New Year (components/newyear) is loaded only when the page shows it.
const HomeNewYear = dynamic(() => import("@/components/newyear/HomeNewYear"));
const HomeNewYearHero = dynamic(() => import("@/components/newyear/HomeNewYear").then((m) => m.HomeNewYearHero));
const HomeNewYearGreeting = dynamic(() => import("@/components/newyear/HomeNewYear").then((m) => m.HomeNewYearGreeting));
const HomeNewYearPanel = dynamic(() => import("@/components/newyear/HomeNewYear").then((m) => m.HomeNewYearPanel));

type CompanyStat = { value: string; label: string };

export type HomeV5Props = {
  courses: Course[];
  testimonials: Testimonial[];
  faqs: FaqGroup[];
  companyStats: CompanyStat[];
  trustLogos: TrustLogo[];
  home: HomePageDoc | null;
  marketplace: FinderMarketplace;
  phone: string;
  email: string;
  /** Force the Halloween event on even without ?event=halloween in the URL —
      used by the homepage takeover that renders this page at "/". */
  forceEvent?: boolean;
  /** The seasonal look the server renders the page with (see useHolidayParam). */
  startHoliday?: RbsHoliday | null;
};

const POPULAR_SLUGS = ["food-handler", "alcohol", "food-manager", "sexual-harassment", "tabc", "rbs"];

export default function HomeV5({
  courses,
  testimonials,
  faqs,
  companyStats,
  trustLogos,
  home,
  marketplace,
  phone,
  email,
  forceEvent = false,
  startHoliday = null
}: HomeV5Props) {
  const { buyer, setAudience: setCartAudience } = useCart();
  const [audience, setAudienceState] = useState<Audience>("self");

  // The cart is the source of truth for who's buying; the hero toggle just
  // writes to it. Mirror it back so a returning team buyer lands on team copy.
  useEffect(() => {
    setAudienceState(buyer.audience === "company" ? "team" : "self");
  }, [buyer.audience]);

  const chooseAudience = useCallback(
    (a: Audience) => {
      setAudienceState(a);
      setCartAudience(a === "team" ? "company" : "individual");
    },
    [setCartAudience]
  );

  const popularSlugs = home?.popularSlugs?.length ? home.popularSlugs : POPULAR_SLUGS;
  const featured = testimonials.filter((t) => t.featured);
  const quotes = featured.length ? featured : testimonials;
  const faqItems = (faqs[0]?.items || []).slice(0, 6);
  // The same Studio copy the canonical home page reads (Home Page → "For
  // myself" / "For my team"), so edits there land on both pages.
  const studio = audience === "team" ? home?.audienceTeam : home?.audienceSelf;
  // ?event=halloween: the event bar on top and a themed hero. Nothing else
  // on the page changes, and it switches itself off once the offer ends.
  const halloween = useHalloween(forceEvent);
  // The Fall / Thanksgiving event works the same way with its own code
  // (components/v5/fall). Only one event shows at a time: should both codes
  // ever be live together, Halloween keeps the page exactly as it is today.
  const fallLive = useFall(forceEvent);
  const fall = !halloween && fallLive;
  // Christmas / New Year look: with ?event=christmas or ?event=newyear, and on
  // "/" by default while it's in season (components/holiday/holiday.ts).
  // Never alongside Halloween or Thanksgiving.
  const holidayAsked = useHolidayParam(forceEvent, startHoliday);
  // ?event=christmas2: the daylight, American Christmas look (components/v5/christmas2).
  const c2Asked = useChristmas2();
  const c2 = !halloween && !fall && c2Asked;
  const holiday = !halloween && !fall && !c2 ? holidayAsked : null;
  const eventClass = halloween ? " v5--halloween" : fall ? " v5--fall" : c2 ? " v5--c2" : holiday === "newyear" ? " v5--ny" : holiday ? ` v5--hol v5--hol-${holiday}` : "";

  return (
    <FinderV5Provider marketplace={marketplace}>
      {halloween && <HalloweenBar />}
      {fall && <FallBar />}
      {fall && <FallPageLeaves />}
      {holiday === "christmas" && <HomeHolidayBar kind={holiday} year={newYearFor()} />}
      {c2 && <C2Bar />}
      {c2 && <C2Sections />}
      {holiday === "christmas" && <HomeSnowfall />}
      {holiday === "christmas" && <HomeChristmasSections />}
      {holiday === "newyear" && <HomeNewYear />}
      <div className={`v5${eventClass}`}>
        <HeroV5
          audience={audience}
          onAudience={chooseAudience}
          home={home}
          decor={halloween ? <HalloweenDecor /> : fall ? <FallDecor /> : c2 ? <C2HeroDecor /> : holiday === "christmas" ? <HomeChristmasDecor /> : holiday === "newyear" ? <HomeNewYearHero /> : null}
          greeting={holiday === "newyear" ? <HomeNewYearGreeting /> : undefined}
        />
        <TrustStrip logos={trustLogos} label={studio?.trustLabel} />
        <PillarsV5 head={home?.pillarsHead} pillars={home?.pillars} />
        {/* State and course type are picked once, in the hero finder bar. */}
        <CourseExplorer
          simple
          listTop={fall ? <FallSaleCard /> : c2 ? <C2SaleCard /> : holiday === "christmas" ? <HomeChristmasListDecor /> : undefined}
          panelDecor={fall ? <FallPanelVine /> : c2 ? <C2PanelDecor /> : holiday === "christmas" ? <><HomeChristmasPanelDecor /><C2PanelHangs /></> : holiday === "newyear" ? <HomeNewYearPanel /> : undefined}
        />
        <PopularRail courses={courses} slugs={popularSlugs} head={home?.popularHead} />
        <StatsBand stats={companyStats} />
        <RolesMarquee />
        <TeamsSplit onAudience={chooseAudience} />
        <HowItWorks audience={audience} head={home?.howHead} studio={studio} />
        <TestimonialsV5 items={quotes} companyStats={companyStats} head={home?.opinionsHead} />
        <FaqV5 items={faqItems} head={home?.faqTeaserHead} ctaLabel={home?.faqTeaserCtaLabel} />
        <FinalCta
          phone={phone}
          email={email}
          heading={(audience === "team" && home?.bottomCta?.heading) || studio?.bottomTitle}
          lede={(audience === "team" && home?.bottomCta?.lede) || studio?.bottomLede}
        />
      </div>
    </FinderV5Provider>
  );
}
