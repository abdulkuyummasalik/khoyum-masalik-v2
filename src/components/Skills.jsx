
import LogoLoop from './LogoLoop';
import CardGlare from './CardGlare';
import SectionHeader from './SectionHeader';

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import * as SiIcons from "react-icons/si";

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [skillGroups, setSkillGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSkillsData = async () => {
      try {
        const docRef = doc(db, "skills", "data");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          
          if (data.skills) {
            // Transform string icons into react components for LogoLoop
            const parsedSkills = data.skills.map(s => {
              const IconComp = SiIcons[s.iconName] || SiIcons.SiActigraph;
              return {
                ...s,
                node: <IconComp style={{ color: s.color }} />
              };
            });
            setSkills(parsedSkills);
          }
          
          if (data.skillGroups) {
            setSkillGroups(data.skillGroups);
          }
        }
      } catch (error) {
        console.error("Error fetching skills data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSkillsData();
  }, []);

  return (
    <section
      id="skills"
      className="w-full py-20 text-foreground relative overflow-hidden scroll-mt-28"
      aria-label="Teknologi dan Keahlian"
    >
      <SectionHeader
        titlePrefix="Teknologi &"
        titleHighlight="Keahlian"
        highlightClassName="text-emerald-400"
        description="Tumpukan teknologi yang saya gunakan untuk membangun pengalaman web yang cepat, rapi, dan elegan."
      />

      {loading ? (
        <div className="w-full py-20 flex justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-foreground/20 border-t-emerald-400 animate-spin" />
        </div>
      ) : (
        <>
          {skills.length > 0 && (
            <div className="km-container mb-10 text-center">
              <LogoLoop
                logos={skills}
                speed={42}
                direction="left"
                logoHeight={52}
                gap={64}
                hoverSpeed={12}
                scaleOnHover={true}
                fadeOut={true}
                ariaLabel="Logo teknologi"
              />
            </div>
          )}

          <div className="km-container mt-14">
        <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, idx) => (
            <CardGlare key={idx} roundedClass="rounded-2xl">
              <div className="rounded-2xl border border-white/10 w-full p-6 md:p-7 bg-card">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold">{group.title}</h3>
                  <div className="flex items-center gap-2 text-2xl">
                    {group.icons?.map((icon, i) => {
                      const IconComp = SiIcons[icon.iconName] || SiIcons.SiActigraph;
                      return (
                        <span key={i} className="inline-flex">
                          <IconComp style={{ color: icon.color }} />
                        </span>
                      );
                    })}
                  </div>
                </div>
                <p className="mt-2 text-muted-foreground text-sm">{group.caption}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((it, i) => (
                    <span key={i} className="text-xs px-3 py-1 rounded-full bg-muted border border-white/10 text-foreground/90">
                      {it}
                    </span>
                  ))}
                </div>
              </div>
            </CardGlare>
          ))}
        </div>
      </div>
      </>
      )}
    </section>
  );
};

export default Skills;
