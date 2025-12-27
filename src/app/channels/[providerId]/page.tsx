import { use } from "react";
import ChannelsPage from "@/views/ChannelsPage";

export default function Page({ params }: { params: Promise<{ providerId: string }> }) {
  const resolvedParams = use(params);
  return <ChannelsPage providerId={resolvedParams.providerId} />;
}
