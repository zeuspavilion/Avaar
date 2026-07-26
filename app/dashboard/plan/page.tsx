import type { Metadata } from "next";
import PlanView from "./PlanView";

export const metadata: Metadata = {
  title: "Plan and usage",
};

export default function Page() {
  return <PlanView />;
}
