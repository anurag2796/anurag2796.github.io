import { createHashRouter } from 'react-router';
import { Root } from '@/pages/Root';
import { HomePage } from '@/pages/HomePage';
import { WorkPage } from '@/pages/WorkPage';
import { CaseStudyPage } from '@/pages/ProjectPage';
import { ResearchPage } from '@/pages/ResearchPage';
import { ExperiencePage } from '@/pages/ExperiencePage';
import { WritingPage } from '@/pages/WritingPage';
import { AboutPage } from '@/pages/AboutPage';

export const router = createHashRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: HomePage },
      { path: 'work', Component: WorkPage },
      { path: 'work/:slug', Component: CaseStudyPage },
      { path: 'research', Component: ResearchPage },
      { path: 'experience', Component: ExperiencePage },
      { path: 'writing', Component: WritingPage },
      { path: 'about', Component: AboutPage },
    ],
  },
]);
