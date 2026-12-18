import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SignDetail } from "@/components/sign/sign-detail";
import { A11yList, ApiTable } from "@/components/site/item-sections";
import { SIGN_ITEMS } from "@/lib/sign/meta";
import { signDemo, signFiles } from "@/lib/sign/source";
import "@/components/site/item-page.css";
import { itemParams } from "@/i18n/static";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, SIGN_ITEMS.map((i) => ({ slug: i.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/signature/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = SIGN_ITEMS.find((i) => i.slug === slug);
  return item ? { title: `${item.title} · Signature · Dahomey Design`, description: item.summary } : {};
}

export default async function SignItemPage({ params }: PageProps<"/[locale]/signature/[slug]">) {
  const { slug } = await params;
  const item = SIGN_ITEMS.find((i) => i.slug === slug);
  if (!item) notFound();
  const [files, demo] = await Promise.all([signFiles(slug), signDemo(slug)]);
  return (
    <SignDetail slug={slug} files={files} demo={demo}>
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
    </SignDetail>
  );
}
