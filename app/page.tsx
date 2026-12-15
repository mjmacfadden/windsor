// Home page: the card maker. Also opens the original-style links
// (/?to=…&from=…&message=…&imageId=…&hide=true) that people shared from the old site.
import type { Metadata } from "next";
import { auth } from "@/auth";
import { getFavoriteIds } from "@/lib/data";
import { getDesign, imageUrl } from "@/lib/designs";
import CardDesigner from "@/components/CardDesigner";
import CardViewer from "@/components/CardViewer";

function param(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const design = getDesign(param((await searchParams).imageId));
  return design ? { openGraph: { images: [imageUrl(design)] } } : {};
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const card = {
    designId: param(sp.imageId),
    to: param(sp.to),
    from: param(sp.from),
    message: param(sp.message),
  };

  // A shared link: show only the card.
  if (param(sp.hide) === "true") {
    return <CardViewer imageSrc={imageUrl(getDesign(card.designId))} to={card.to} from={card.from} message={card.message} />;
  }

  const session = await auth();
  const userId = session?.user?.id;
  return (
    <CardDesigner
      initial={card}
      signedIn={Boolean(userId)}
      accountFavorites={userId ? await getFavoriteIds(userId) : null}
    />
  );
}
