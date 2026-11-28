import Chapter from "@/components/Chapter";
import { about } from "@/content/home";

export default function About() {
  const [first, ...rest] = about.paragraphs;
  return (
    <Chapter id="akar" title={about.title}>
      <div className="grid max-w-[64ch] gap-6">
        <p className="text-xl leading-relaxed sm:text-[1.35rem]">{first}</p>
        {rest.map((p) => (
          <p key={p} className="text-text-soft">
            {p}
          </p>
        ))}
      </div>
    </Chapter>
  );
}
