import type { Metadata } from "next";
import { ApiConsole } from "@/components/ApiConsole";

export const metadata: Metadata = {
  title: "API Test Konsolu | Görev Defteri",
};

export default function ConsolePage() {
  return <ApiConsole />;
}
