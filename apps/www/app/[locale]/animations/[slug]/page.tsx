import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MoDetail } from "@/components/motion/mo-detail";
import { A11yList, ApiTable } from "@/components/site/item-sections";
import { MOTION_ITEMS } from "@/lib/motion/meta";
import { motionDemo, motionFiles } from "@/lib/motion/source";
import "@/components/site/item-page.css";
import { itemParams } from "@/i18n/static";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, MOTION_ITEMS.map((i) => ({ slug: i.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/animations/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = MOTION_ITEMS.find((i) => i.slug === slug);
  return item ? { title: `${item.title} · Animations · Dahomey Design`, description: item.lead } : {};
}

export default async function MotionItemPage({ params }: PageProps<"/[locale]/animations/[slug]">) {
  const { slug } = await params;
  const item = MOTION_ITEMS.find((i) => i.slug === slug);
  if (!item) notFound();
  const [files, demo] = await Promise.all([motionFiles(slug), motionDemo(slug)]);
  return (
    <MoDetail slug={slug} files={files} demo={demo}>
      <section aria-labelledby="api-title" className="mt-10">
        <h2 id="api-title" className="mb-3 text-[20px] font-semibold tracking-[-0.02em]">
          API
        </h2>
        <ApiTable props={item.api} />
      </section>
      <section aria-labelledby="a11y-title" className="mt-10">
        <h2 id="a11y-title" className="mb-3 text-[20px] font-semibold tracking-[-0.02em]">
          Accessibilité
        </h2>
        <A11yList notes={item.a11y} />
      </section>
    </MoDetail>
  );
}
