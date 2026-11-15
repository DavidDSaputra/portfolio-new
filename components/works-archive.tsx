"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import FigLabel from "@/components/ui/fig-label";
import { ArrowIcon } from "@/components/ui/pill-button";
import { Reveal, RevealTitle } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";
import { projects, works, type Project } from "@/lib/content";

const EASE = [0.16, 1, 0.3, 1] as const;
const archive = works.archive;
type FilterKey = (typeof archive.filters)[number]["key"];
const pad = (value: number) => String(value).padStart(2, "0");

function FolderIcon({ project }: { project: Project }) {
  return (
    <span aria-hidden="true" className="relative block h-24 w-32 shrink-0 sm:h-28 sm:w-36">
      <svg viewBox="0 0 144 112" className="absolute inset-0 size-full drop-shadow-[0_10px_12px_rgb(39_101_155/0.18)]">
        <path
          d="M11 32a8 8 0 0 1 8-8h35l12 10h59a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H19a8 8 0 0 1-8-8Z"
          fill="#94CCFA"
          stroke="#6CAFE7"
          strokeWidth="2"
        />
      </svg>
      <span className="finder-paper absolute top-[26%] left-[27%] h-[52%] w-[48%] overflow-hidden rounded-[5px] border-2 border-white bg-white shadow-[0_2px_8px_rgb(18_60_100/0.22)]">
        <img src={project.thumb} alt="" loading="lazy" decoding="async" className="size-full object-cover object-top" />
      </span>
      <svg viewBox="0 0 144 112" className="finder-folder-front absolute inset-0 size-full">
        <defs>
          <linearGradient id={`finder-front-${project.slug}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#71BEF5" />
            <stop offset="1" stopColor="#3B9BE6" />
          </linearGradient>
        </defs>
        <path
          d="M9 54a8 8 0 0 1 8-8h110a8 8 0 0 1 8 8l-4 42a8 8 0 0 1-8 7H21a8 8 0 0 1-8-7Z"
          fill={`url(#finder-front-${project.slug})`}
          stroke="#318CD5"
          strokeWidth="1.5"
        />
        <path d="M17 51h110" stroke="white" strokeOpacity=".42" strokeWidth="2" />
      </svg>
    </span>
  );
}

function FolderTile({ project, onOpen, isOpen }: { project: Project; onOpen: (button: HTMLButtonElement) => void; isOpen: boolean }) {
  return (
    <button
      type="button"
      data-open={isOpen}
      onClick={(event) => onOpen(event.currentTarget)}
      aria-label={`Open ${project.title}`}
      aria-expanded={isOpen}
      aria-controls={isOpen ? "archive-preview" : undefined}
      className="finder-folder group flex h-full w-full flex-col items-center rounded-xl px-2 py-4 text-center outline-none transition-colors duration-300 hover:bg-sky/40 focus-visible:bg-sky/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink sm:px-3"
    >
      <FolderIcon project={project} />
      <span className="mt-1.5 line-clamp-2 max-w-[12rem] text-[0.82rem] leading-snug font-semibold text-ink sm:text-sm">
        {project.title}
      </span>
      <span className="mt-1 max-w-full truncate font-mono text-[0.62rem] tracking-wide text-ink-soft sm:text-[0.67rem]">
        {project.name}
      </span>
    </button>
  );
}

function ProjectPreview({ project, onBack, backRef }: { project: Project; onBack: () => void; backRef: React.RefObject<HTMLButtonElement | null> }) {
  const target = project.href ?? project.download;
  return (
    <div className="min-h-full p-4 sm:p-6 lg:p-8">
      <button
        ref={backRef}
        type="button"
        onClick={onBack}
        className="tab tab-press inline-flex items-center gap-2 bg-card px-3.5 py-2 text-sm font-semibold text-ink [--tab-depth:2px]"
      >
        <ArrowIcon className="size-3.5 rotate-180" />
        {archive.finder.backLabel}
      </button>

      <div className="mt-6 grid gap-7 lg:grid-cols-[minmax(0,1.3fr)_minmax(17rem,0.7fr)] lg:items-start lg:gap-9">
        <div className="overflow-hidden rounded-2xl border border-line bg-card p-2 shadow-soft sm:p-3">
          <div className="flex items-center gap-1.5 border-b border-line px-2 pb-2.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
            <span className="ml-2 truncate font-mono text-[0.68rem] text-ink-soft">{project.name}</span>
          </div>
          <div className="mt-2.5 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl bg-sky/50">
            <img
              src={project.image}
              alt={`${project.title} project preview`}
              loading="lazy"
              decoding="async"
              className={cn("size-full", project.fit === "contain" ? "object-contain p-3" : "object-cover object-top")}
            />
          </div>
        </div>

        <div className="flex flex-col items-start">
          <p className="label-mono text-ink-soft">{project.tag}</p>
          <h3 id="archive-preview-title" className="mt-3 text-[clamp(1.7rem,3vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.04em] text-ink">
            {project.title}
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">{project.desc}</p>
          <dl className="mt-6 grid w-full grid-cols-2 gap-4 border-y border-line py-4">
            <div>
              <dt className="label-mono text-ink-soft">{archive.finder.roleLabel}</dt>
              <dd className="mt-1.5 text-sm font-semibold text-ink">{project.role}</dd>
            </div>
            <div>
              <dt className="label-mono text-ink-soft">{archive.finder.statusLabel}</dt>
              <dd className="mt-1.5 text-sm font-semibold text-ink">{project.status}</dd>
            </div>
          </dl>
          {project.likes !== undefined && (
            <p className="label-mono mt-4 text-ink-soft">♥ {project.likes} {archive.likesLabel}</p>
          )}
          {target && (
            <a
              href={target}
              {...(project.href ? { target: "_blank", rel: "noopener noreferrer" } : { download: true })}
              className="tab tab-press mt-6 inline-flex items-center gap-3 bg-ink px-5 py-3 text-sm font-semibold text-bg [--tab-shadow:var(--color-accent)]"
            >
              {project.href ? archive.finder.viewLabel : archive.finder.downloadLabel}
              <ArrowIcon className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default function WorksArchive() {
  const reduced = useReducedMotion() ?? false;
  const [filter, setFilter] = useState<FilterKey>("all");
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const backRef = useRef<HTMLButtonElement | null>(null);

  const counts = useMemo(() => {
    const map = new Map<FilterKey, number>();
    for (const item of archive.filters) {
      map.set(item.key, item.key === "all" ? projects.length : projects.filter((project) => project.categories.includes(item.key as Exclude<FilterKey, "all">)).length);
    }
    return map;
  }, []);

  const visible = useMemo(
    () => filter === "all" ? projects : projects.filter((project) => project.categories.includes(filter)),
    [filter],
  );
  const openProject = openSlug ? projects.find((project) => project.slug === openSlug) : undefined;

  const closeProject = () => {
    setOpenSlug(null);
    requestAnimationFrame(() => openerRef.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (!openSlug) return;
    backRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProject();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openSlug]);

  const chooseFilter = (next: FilterKey) => {
    setFilter(next);
    setOpenSlug(null);
  };

  return (
    <section id="archive" aria-label={archive.figLabel} className="relative overflow-x-clip pb-[clamp(5rem,12vw,10rem)]">
      <div className="shell">
        <header className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8">
            <Reveal><FigLabel fig={archive.fig} label={archive.figLabel} /></Reveal>
            <RevealTitle lines={archive.heading} className="display mt-6 text-[clamp(3.25rem,12vw,10rem)]" />
          </div>
          <Reveal delay={0.15} className="lg:col-span-4 lg:pb-4">
            <p className="max-w-sm text-base leading-relaxed text-ink-soft sm:text-lg">{archive.intro}</p>
          </Reveal>
        </header>

        <Reveal className="mt-9 sm:mt-12">
          <div className="overflow-hidden rounded-[1.35rem] border border-ink/15 bg-card shadow-lift sm:rounded-[1.75rem]">
            <div className="flex min-h-14 items-center justify-between gap-3 border-b border-line bg-[#f8fafc]/90 px-4 sm:px-5">
              <div aria-hidden="true" className="flex gap-2">
                <span className="size-3 rounded-full border border-[#e0443e] bg-[#ff5f57]" />
                <span className="size-3 rounded-full border border-[#dea123] bg-[#febc2e]" />
                <span className="size-3 rounded-full border border-[#1caa36] bg-[#28c840]" />
              </div>
              <p className="truncate text-sm font-semibold text-ink">{archive.finder.title}</p>
              <span aria-hidden="true" className="grid size-7 grid-cols-2 gap-0.5 rounded-md border border-line bg-white p-1.5">
                <i className="rounded-[1px] bg-ink/60" /><i className="rounded-[1px] bg-ink/60" />
                <i className="rounded-[1px] bg-ink/60" /><i className="rounded-[1px] bg-ink/60" />
              </span>
            </div>

            <div className="flex min-h-[32rem] sm:min-h-[38rem]">
              <aside aria-label="Project categories" className="hidden w-48 shrink-0 border-r border-line bg-[#f5f8fc] p-3 md:block lg:w-56 lg:p-4">
                <p className="label-mono px-3 py-2 text-ink-soft">Favorites</p>
                <nav className="mt-1 space-y-1">
                  {archive.filters.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={filter === item.key}
                      onClick={() => chooseFilter(item.key)}
                      className={cn("flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors", filter === item.key ? "bg-[#dcecff] text-ink" : "text-ink-soft hover:bg-white hover:text-ink")}
                    >
                      <span aria-hidden="true" className="text-[#388fd7]">▣</span>
                      <span className="flex-1">{item.label}</span>
                      <span className="font-mono text-[0.68rem]">{pad(counts.get(item.key) ?? 0)}</span>
                    </button>
                  ))}
                </nav>
                <p className="label-mono mt-10 px-3 leading-relaxed text-ink-soft">{archive.finder.openHint}</p>
              </aside>

              <div className="min-w-0 flex-1">
                <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line px-4 sm:px-6">
                  <p className="truncate font-mono text-[0.66rem] tracking-wide text-ink-soft sm:text-xs">
                    {archive.finder.location}{openProject ? ` / ${openProject.name}` : ""}
                  </p>
                  <p aria-live="polite" className="shrink-0 font-mono text-[0.66rem] text-ink-soft">{pad(visible.length)} {archive.countLabel}</p>
                </div>

                <div role="group" aria-label="Project categories" className="flex gap-1.5 overflow-x-auto border-b border-line px-3 py-2 md:hidden">
                  {archive.filters.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={filter === item.key}
                      onClick={() => chooseFilter(item.key)}
                      className={cn("shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors", filter === item.key ? "bg-[#dcecff] text-ink" : "text-ink-soft hover:bg-sky/50")}
                    >
                      {item.label} <span className="ml-1 font-mono text-[0.65rem]">{pad(counts.get(item.key) ?? 0)}</span>
                    </button>
                  ))}
                </div>

                <div className="relative min-h-[28rem] sm:min-h-[34rem]">
                  <div inert={Boolean(openProject)} className="max-h-[min(70vh,46rem)] min-h-[28rem] overflow-y-auto px-2 py-3 sm:min-h-[34rem] sm:px-4 sm:py-5">
                    <ul className="grid list-none grid-cols-2 gap-1 sm:grid-cols-3 sm:gap-2 lg:grid-cols-4 xl:grid-cols-5">
                      <AnimatePresence mode="popLayout">
                        {visible.map((project, index) => (
                          <motion.li
                            key={project.slug}
                            layout
                            initial={reduced ? false : { opacity: 0, y: 16, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={reduced ? undefined : { opacity: 0, y: -10, scale: 0.94 }}
                            transition={{ duration: reduced ? 0 : 0.42, delay: reduced ? 0 : (index % 5) * 0.035, ease: EASE, layout: { duration: reduced ? 0 : 0.45, ease: EASE } }}
                          >
                            <FolderTile
                              project={project}
                              isOpen={openSlug === project.slug}
                              onOpen={(button) => { openerRef.current = button; setOpenSlug(project.slug); }}
                            />
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  </div>

                  <AnimatePresence>
                    {openProject && (
                      <motion.div
                        key={openProject.slug}
                        id="archive-preview"
                        role="region"
                        aria-labelledby="archive-preview-title"
                        className="absolute inset-0 z-10 overflow-y-auto bg-[#f8fbff]"
                        initial={reduced ? false : { opacity: 0, y: 24, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduced ? undefined : { opacity: 0, y: 18, scale: 0.97 }}
                        transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : 0.16, ease: EASE }}
                      >
                        <ProjectPreview project={openProject} onBack={closeProject} backRef={backRef} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="flex min-h-9 items-center justify-between gap-3 border-t border-line bg-[#f8fafc] px-4 font-mono text-[0.65rem] text-ink-soft sm:px-5">
              <span>{openProject?.name ?? archive.finder.title}</span>
              <span>{pad(visible.length)} {archive.countLabel}</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
