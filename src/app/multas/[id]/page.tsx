import { notFound } from "next/navigation";

import { FineDetails } from "@/features/fines/components/fine-details";
import { getFineByIdForUser } from "@/lib/db/fines";
import { requireSession } from "@/lib/auth/session";

type PageProps = { params: Promise<{ id: string }> };

export default async function FineDetailsPage({ params }: PageProps) {
  const session = await requireSession();
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id < 1) notFound();

  const fine = getFineByIdForUser(id, session.id);
  if (!fine) notFound();

  return <FineDetails fine={fine} />;
}
