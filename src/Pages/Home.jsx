import AboutUs from "../components/AboutUs";
import Courses from "../components/Courses";
import FAQ from "../components/Faqs";
import HeroSection from "../components/HeroSection";
import PhotoStrip from "../components/PhotoStrip";
import Team from "../components/Team";


export default function Home() {
  return (
       <main className="relative overflow-hidden bg-[#f1f6f5] font-body text-[#0a2230] dark:bg-[#071b26] dark:text-[#e9f3f1]">
      {/* one soft glow near the hero, part of the page so it never ends at a section edge */}
      <div className="pointer-events-none absolute right-[-12%] top-[4%] h-[620px] w-[620px] rounded-full bg-teal-600/10 blur-3xl dark:bg-teal-300/10" />
 
      <div className="relative">
        <HeroSection />
          <AboutUs/>
           <Team/>
              <Courses />
        <PhotoStrip />
      
        
     
      <FAQ/>
      </div>
    </main>
  );
}