import Button from "@/components/Button";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[80svh] max-w-3xl flex-col justify-center px-5 pt-24 sm:px-8">
      <p className="text-sm text-text-soft">Halaman tidak ditemukan</p>
      <h1 className="mt-4 text-[clamp(2.4rem,6vw,4rem)] font-light tracking-[-0.04em]">
        Jalan setapak ini hilang di kabut.
      </h1>
      <p className="mt-5 max-w-[50ch] text-lg text-text-soft">
        Alamat yang kamu buka tidak ada. Kembali ke beranda untuk melihat karya dan cara menghubungi saya.
      </p>
      <div className="mt-8">
        <Button href="/">Kembali ke beranda</Button>
      </div>
    </section>
  );
}
