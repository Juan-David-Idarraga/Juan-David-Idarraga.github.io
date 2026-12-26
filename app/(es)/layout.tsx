import { buildMetadata, RootDocument } from "@/components/root-document";

export const metadata = buildMetadata("es");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument locale="es">{children}</RootDocument>;
}
