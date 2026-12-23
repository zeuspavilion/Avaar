import type { Metadata } from "next";
import AdminConsole from "./AdminConsole";

export const metadata: Metadata = {
  title: "Admin console",
};

export default function Page() {
  return <AdminConsole />;
}
