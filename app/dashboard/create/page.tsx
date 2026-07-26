import type { Metadata } from "next";
import CreateStudio from "./CreateStudio";

export const metadata: Metadata = {
  title: "Generate video",
};

export default function Page() {
  return <CreateStudio />;
}
