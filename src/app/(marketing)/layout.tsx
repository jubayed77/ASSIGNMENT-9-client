import { Navbar } from "@/components/home/navbar";
import FooterPage from "@/components/home/footer";

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />
      <main className="flex-1 overflow-x-hidden">{children}</main>
      <FooterPage />
    </>
  );
}
