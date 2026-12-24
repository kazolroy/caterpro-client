"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { Img } from "../ui";

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=75`;

export function Hero() {
  return (
    <section className="overflow-hidden">
      <div className="wrap grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="mb-4 inline-block rounded-full border border-secondary px-4 py-1 text-sm font-semibold text-secondary">Weddings · Offices · Birthdays · Family tables</p>
          <h1 className="text-4xl font-semibold leading-tight text-primary sm:text-6xl">Great events start with a <em className="text-secondary">well-laid table</em>.</h1>
          <p className="mt-5 max-w-xl text-lg text-base-content/75">CaterPro connects you with professional caterers. Compare packages dish by dish, book in minutes and pay after your event.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/packages" className="btn btn-primary btn-lg">Explore Catering Services</Link>
            <Link href="/partner" className="btn btn-outline btn-primary btn-lg">Become a Catering Partner</Link>
          </div>
        </motion.div>
        <motion.div className="grid grid-cols-5 gap-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }}>
          <Img eager src={photo("1555244162-803834f70033")} alt="Catering buffet with chafing dishes" className="col-span-3 h-80 w-full rounded-t-full sm:h-[30rem]" />
          <div className="col-span-2 flex flex-col justify-end gap-4">
            <Img eager src={photo("1763376360111-3597e5877517")} alt="Chef arranging small plates" className="h-36 w-full rounded-box sm:h-56" />
            <Img eager src={photo("1511795409834-ef04bbd61622")} alt="Elegant event table setting" className="h-36 w-full rounded-box sm:h-56" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
