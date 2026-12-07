import type { Metadata } from "next";
import { CmsPage } from "@/components/site/cms-page";
import { pageMetadata } from "@/lib/page-meta";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("/");
export default function Home() {
  return <CmsPage path="/" />;
}
