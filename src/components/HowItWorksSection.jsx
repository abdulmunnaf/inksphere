"use client";

import { motion } from "framer-motion";

const steps = [
  {
    step: "01",
    title: "Browse & Search",
    description: "Explore diverse catalogs from community libraries, student archives, and book owners in your city.",
    icon: "🔍",
  },
  {
    step: "02",
    title: "Request Delivery",
    description: "Pay the nominal doorstep delivery fee securely with Stripe Checkout. Track order in real-time.",
    icon: "💳",
  },
  {
    step: "03",
    title: "Librarian Dispatches",
    description: "Your local provider packages the book and updates order status from Pending to Dispatched.",
    icon: "🚚",
  },
  {
    step: "04",
    title: "Read & Verified Review",
    description: "Enjoy reading at home. Once marked Delivered, unlock the ability to leave verified reviews.",
    icon: "⭐",
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-2 border border-emerald-200/60 dark:border-emerald-800/40">
            <span>⚡</span> Simple & Reliable
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            How BiblioDrop Works
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Four easy steps from digital browsing to physical book delivery on your doorstep.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((st, i) => (
            <motion.div
              key={st.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              className="relative flex flex-col items-start rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 p-6 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center justify-between w-full mb-4">
                <span className="text-3xl">{st.icon}</span>
                <span className="text-2xl font-black text-slate-300 dark:text-slate-700">
                  {st.step}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {st.title}
              </h3>

              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {st.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
