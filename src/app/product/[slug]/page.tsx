import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { getProductSafe } from "@/lib/queries";

export const revalidate = 10; // ISR — cached at the edge, fresh within 10s of an admin edit

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { getProduct } = await import("@/lib/queries");
    const product = await getProduct(slug);
    if (product) {
      return {
        title: product.name,
        description: product.description?.slice(0, 150) ?? undefined,
        openGraph: {
          images: product.image_url ? [product.image_url] : undefined,
        },
      };
    }
  } catch {
    /* fall through to default */
  }
  return { title: "Product" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductSafe(slug);

  // undefined = the server could not reach the DB (e.g. sandbox preview) → let the client retry.
  if (product === null) notFound();

  return <ProductDetail slug={slug} initial={product ?? null} />;
}
