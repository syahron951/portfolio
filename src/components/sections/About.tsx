import Chapter from "@/components/Chapter";
import { about } from "@/content/home";
import VideoLoop from "@/components/fx/VideoLoop";
import { videoAsset } from "@/lib/assets";

export default function About() {
  const [first, ...rest] = about.paragraphs;
  const dew = videoAsset("dew");
  return (
    <Chapter id="akar" title={about.title} media={dew && <VideoLoop src={dew} className="size-full" />}>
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
