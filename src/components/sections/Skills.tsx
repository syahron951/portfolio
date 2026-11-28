import Chapter from "@/components/Chapter";
import { skillGroups } from "@/content/skills";
import { skills } from "@/content/home";

export default function Skills() {
  return (
    <Chapter id="alat" title={skills.title} intro={skills.intro} tint>
      <dl className="divide-y divide-line border-y border-line">
        {skillGroups.map((g) => (
          <div key={g.name} className="grid gap-4 py-7 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-lg font-medium">{g.name}</dt>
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
