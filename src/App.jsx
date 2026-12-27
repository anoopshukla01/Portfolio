import React, { useState } from 'react';
import { SmoothScroll } from './components/SmoothScroll';
import { CustomCursor } from './components/CustomCursor';
import { BackgroundVideoCanvas } from './components/BackgroundVideoCanvas';
import { HeroSection } from './components/HeroSection';
import { SelectedProjects } from './components/SelectedProjects';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { MyProcess } from './components/MyProcess';
import { WhatIDo } from './components/WhatIDo';
import { ToolsIUse } from './components/ToolsIUse';
import { KindWords } from './components/KindWords';
import { ContactCTA } from './components/ContactCTA';
import { Footer } from './components/Footer';

export const App = () => {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <SmoothScroll>
      <div className="relative min-h-screen bg-transparent text-[#D8B9A3] selection:bg-[#8A1F37] selection:text-[#FAF6F2] overflow-x-hidden">
        {/* Custom Desktop Cursor */}
        <CustomCursor />

        {/* The video frames as the whole website background canvas, scrubbed continuously */}
        <BackgroundVideoCanvas />

        {/* Text & Content Placed Directly on the Frame Sequence */}
        <div className="relative z-10 w-full">
          {/* 1. Hero Section */}
          <HeroSection />

          {/* 2. Selected Projects */}
          <SelectedProjects onOpenProject={(proj) => setSelectedProject(proj)} />

          {/* 3. My Process */}
          <MyProcess />

          {/* 4. What I Do */}
          <WhatIDo />

          {/* 5. Tools I Use */}
          <ToolsIUse />

          {/* 6. Kind Words */}
          <KindWords />

          {/* 7. Contact CTA & B&W Portrait */}
          <ContactCTA />

          {/* 8. Footer Strip */}
          <Footer />
        </div>

        {/* Project Detail Modal with Maroon Curtain Wipe */}
        {selectedProject && (
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </div>
    </SmoothScroll>
  );
};

export default App;
