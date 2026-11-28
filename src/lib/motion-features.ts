// Fitur Motion dimuat async lewat <LazyMotion> (lihat MotionRoot) supaya JS awal kecil.
// domAnimation = animate, variants, exit, hover/tap/focus, inView. Cukup untuk situs ini
// (tidak ada layout/drag). Komponen wajib memakai `m.*`, bukan `motion.*`.
import { domAnimation } from "motion/react";

export default domAnimation;
