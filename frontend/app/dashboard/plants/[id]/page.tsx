import type { Metadata } from "next";
import AuthGate from "../../../../components/auth/AuthGate";
import PlantDetails from "../../../../components/dashboard/PlantDetails";

export const metadata: Metadata = { title: "Plant details" };

export default async function PlantDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AuthGate>{(_user, token) => <PlantDetails id={id} token={token} />}</AuthGate>;
}
