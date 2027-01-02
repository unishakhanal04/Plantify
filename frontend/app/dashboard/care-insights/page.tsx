import type { Metadata } from "next";
import AuthGate from "../../../components/auth/AuthGate";
import DetailedCareInsights from "../../../components/dashboard/DetailedCareInsights";

export const metadata: Metadata = { title: "Care insights" };

export default function CareInsightsPage() { return <AuthGate>{(_user, token) => <DetailedCareInsights token={token} />}</AuthGate>; }
