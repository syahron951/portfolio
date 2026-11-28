import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col justify-end px-5 pb-[12vh] sm:px-8">
      <h1 className="display text-[clamp(3rem,11vw,10rem)]">Jalan ini buntu.</h1>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center text-lg underline decoration-line underline-offset-[6px] hover:decoration-ink">
        Kembali ke awal
      </Link>
    </section>
  );
}
