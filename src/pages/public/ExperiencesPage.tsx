import React from 'react';
import { motion } from 'framer-motion';
import { Anchor, ArrowRight, Compass, MapPin, Sunset, UtensilsCrossed, Waves } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { PHOTO_ASSETS } from '../../data/photoAssets';
import { useTranslation } from '../../i18n/LanguageContext';

export const ExperiencesPage: React.FC = () => {
  const { t } = useTranslation();

  const experiences = [
    {
      id: 'rock-garden',
      icon: Sunset,
      title: t('pub.experiences.rockGardenTitle'),
      distance: t('pub.experiences.rockGardenDist'),
      description: t('pub.experiences.rockGardenDesc'),
      image: PHOTO_ASSETS['exterior-main'].url,
      accent: 'from-[#102820]/70 via-[#102820]/25 to-transparent',
    },
    {
      id: 'sindhudurg',
      icon: Anchor,
      title: t('pub.experiences.fortTitle'),
      distance: t('pub.experiences.fortDist'),
      description: t('pub.experiences.fortDesc'),
      image: PHOTO_ASSETS['deluxe-tv-cove'].url,
      accent: 'from-[#102820]/70 via-[#102820]/25 to-transparent',
    },
    {
      id: 'tarkarli',
      icon: Waves,
      title: t('pub.experiences.tarkarliTitle'),
      distance: t('pub.experiences.tarkarliDist'),
      description: t('pub.experiences.tarkarliDesc'),
      image: PHOTO_ASSETS['standard-cottage'].url,
      accent: 'from-[#102820]/70 via-[#102820]/25 to-transparent',
    },
    {
      id: 'dining',
      icon: UtensilsCrossed,
      title: t('pub.experiences.diningTitle'),
      distance: t('pub.experiences.diningDist'),
      description: t('pub.experiences.diningDesc'),
      image: PHOTO_ASSETS['deluxe-ac-suite'].url,
      accent: 'from-[#102820]/70 via-[#102820]/25 to-transparent',
    },
  ];

  return (
    <div className="bg-[#fbfaf7] pb-24">
      <section className="relative overflow-hidden bg-[#102820] py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.26em] text-[#d8b775]">
                <Compass className="h-4 w-4" />
                {t('pub.experiences.eyebrow')}
              </p>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
                {t('pub.experiences.title')}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-white/80">
                {t('pub.experiences.subtitle')}
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <NavLink
                  to="/rooms"
                  className="inline-flex items-center gap-2 rounded-full bg-[#c79a55] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#102820] shadow-lg transition hover:bg-[#d8b775]"
                >
                  {t('pub.experiences.planTripBtn')}
                  <ArrowRight className="h-4 w-4" />
                </NavLink>
                <NavLink
                  to="/restaurant"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/5 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:border-[#d8b775] hover:text-[#d8b775]"
                >
                  {t('pub.experiences.viewMenuBtn')}
                </NavLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[26px] border border-[#d8b775]/35 bg-[#183a31] p-2.5 shadow-2xl">
                <img
                  src={PHOTO_ASSETS['exterior-main'].url ?? ''}
                  alt="Sun Shine Home Stay in Medha Rajkot, Malvan"
                  className="h-72 w-full rounded-[20px] object-cover sm:h-80"
                />
                <div className="flex items-center justify-between px-3 py-3 text-xs text-white/80">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-[#d8b775]" />
                    Medha Rajkot · Rock Garden Road
                  </span>
                  <span className="rounded-full bg-[#102820] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#d8b775]">
                    Malvan 416606
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-5 lg:px-8">
        <div className="grid gap-7 md:grid-cols-2">
          {experiences.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="group overflow-hidden rounded-[26px] border border-[#e5dec9] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <div className="relative h-56 overflow-hidden bg-[#183a31]">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className={`absolute inset-0 bg-gradient-to-t ${item.accent}`} />
                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#102820]/85 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#d8b775] backdrop-blur-sm">
                      <Icon className="h-3.5 w-3.5" />
                      {item.distance}
                    </span>
                  </div>
                </div>
                <div className="p-6 sm:p-7">
                  <h2 className="font-display text-2xl font-semibold text-[#102820]">
                    {item.title}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-[#4c5b55]">{item.description}</p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

