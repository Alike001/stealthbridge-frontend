import { notFound } from "next/navigation";

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;

/** Business routes take a lowercase organisation UUID; membership is checked by each screen's gate. */
export default async function BusinessLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuid.test(id) || id === "00000000-0000-0000-0000-000000000000") notFound();
  return <>{children}</>;
}
