import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Prijava na usposabljanje ali izpit",
  description: "Spletna prijava na usposabljanje in preizkus znanja o ravnanju z orožjem pri SD Fenix. Prijavnico podpišete na strelišču.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
