import SearchConsolePanel from "@/src/components/Admin/SearchConsolePanel";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Google Search Console | Admin", path: "/admin/google-search-console", index: false, follow: false });
export default function Page() { return <SearchConsolePanel />; }
