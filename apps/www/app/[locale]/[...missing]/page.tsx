import { notFound } from "next/navigation";

/** Unknown addresses under a language end on that language's 404 page. */
export default function Missing() {
  notFound();
}
