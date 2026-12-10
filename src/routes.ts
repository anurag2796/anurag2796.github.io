import { createElement, lazy, Suspense } from "react";
import { createHashRouter, redirect } from "react-router";
import { Layout } from "@/components/Layout";
import { HomePage } from "@/pages/HomePage";
import { WorkPage } from "@/pages/WorkPage";
import { FedLearnPage } from "@/pages/FedLearnPage";
import { TigerResearchBuddyPage } from "@/pages/TigerResearchBuddyPage";
import { FinancialServicesPage } from "@/pages/FinancialServicesPage";
import { ExperiencePage } from "@/pages/ExperiencePage";
import { AboutPage } from "@/pages/AboutPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ProjectStudyPage } from "@/pages/ProjectStudyPage";
import { KalkiPage } from "@/pages/KalkiPage";
import { StoryPage } from "@/pages/StoryPage";
import { StartupsPage } from "@/pages/StartupsPage";
import { ROUTES } from "@/site";

const LazyMerlinPage = lazy(() => import("@/merlin/MerlinPage"));

function MerlinRoute() {
  return createElement(
    Suspense,
    {
      fallback: createElement(
        "main",
        { className: "wrap", style: { paddingBlock: 36 } },
        "Loading…",
      ),
    },
    createElement(LazyMerlinPage),
  );
}

// Hash routing is deliberate: it keeps deep links working on GitHub Pages
// without a 404.html redirect. See CLAUDE.md.
export const router = createHashRouter([
  // The Kalki explainer sits outside Layout so it carries no personal name.
  {
    path: "kalki",
    Component: KalkiPage,
  },
  {
    path: "kalki/desk",
    Component: MerlinRoute,
  },
  {
    path: "merlin",
    loader: () => redirect(ROUTES.kalkiDesk),
  },
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: "work", Component: WorkPage },
      { path: "work/fedlearn", Component: FedLearnPage },
      { path: "work/tigerresearchbuddy", Component: TigerResearchBuddyPage },
      { path: "work/financial-services", Component: FinancialServicesPage },
      { path: "work/:slug", Component: ProjectStudyPage },
      { path: "experience", Component: ExperiencePage },
      { path: "about", Component: AboutPage },
      { path: "story", Component: StoryPage },
      { path: "startups", Component: StartupsPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
