/* Vacancies: what the admin form, the server and the public pages share (reading them: lib/server/jobs.ts). */
import type { Lang } from "./i18n";

export const JOB_TYPES = ["full", "part", "contract", "intern"] as const;
export type JobType = (typeof JOB_TYPES)[number];
export const TYPE_NAMES: Record<Lang, Record<JobType, string>> = {
  en: { full: "Full-time", part: "Part-time", contract: "Contract", intern: "Internship" },
  ka: { full: "სრული განაკვეთი", part: "ნახევარი განაკვეთი", contract: "კონტრაქტი", intern: "სტაჟირება" },
};

/** Plain text; duties and requirements hold one item per line. */
export type JobFields = { title: string; team: string; location: string; description: string; duties: string; requirements: string };
export const EMPTY_JOB: JobFields = { title: "", team: "", location: "", description: "", duties: "", requirements: "" };
/** What is still missing before this language can show on the site (empty list: it can). */
export const jobMissing = (f: JobFields): string[] => [!f.title.trim() && "დასახელება", !f.location.trim() && "ადგილმდებარეობა", !f.description.trim() && "აღწერა"].filter((x) => x !== false);
/** The lines of a text, without the bullets people paste along. */
export const lines = (s: string) => s.split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-–*]\s+|[•·]\s*)/, "").trim()).filter(Boolean);
/** The deadline is the last day one can apply (Tbilisi time). */
export const isClosed = (deadline: string | null, today: string) => !!deadline && deadline < today;
