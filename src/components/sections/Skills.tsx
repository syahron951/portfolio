import Chapter from "@/components/Chapter";
import LottiePlayer from "@/components/fx/LottiePlayer";
import { skillIcons, skillLottie } from "@/components/fx/SkillIcons";
import { skillGroups } from "@/content/skills";
import { skills } from "@/content/home";
import { lottieAsset } from "@/lib/assets";

// Tiap kelompok punya ikon bergerak (Lottie, diputar saat kelompok di-hover);
// fallback ikon garis statis bila file Lottie belum diunduh.

export default function Skills() {
  return (
    <Chapter id="alat" title={skills.title} intro={skills.intro} tint>
      <dl className="divide-y divide-line border-y border-line">
        {skillGroups.map((g) => (
          <div key={g.name} className="group grid gap-4 py-7 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="flex items-center gap-3 text-lg font-medium">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-tint text-accent transition-transform duration-500 ease-[var(--ease-mist)] group-hover:-translate-y-0.5">
                <LottiePlayer
                  src={lottieAsset(skillLottie[g.name])}
                  mode="hover"
                  className="size-7"
                  fallback={<span className="block size-6">{skillIcons[g.name]}</span>}
                />
              </span>
              {g.name}
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li
                    key={s}
                    className="rounded-full bg-surface px-4 py-1.5 text-text ring-1 ring-line transition-colors duration-300 hover:bg-bg"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Chapter>
  );
}
