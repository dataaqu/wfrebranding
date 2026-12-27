import { notFound } from "next/navigation";

/** Any address no other page answers: our own 404 (not-found.tsx) instead of the framework's. */
export const dynamic = "force-dynamic";
export default function Missing() { notFound(); }
