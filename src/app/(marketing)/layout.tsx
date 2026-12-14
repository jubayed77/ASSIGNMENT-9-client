import { Navbar } from "@/components/home/navbar";
import FooterPage from "@/components/home/footer";

/** Marketing pages (home, sign in, sign up) share the site chrome. */
export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <FooterPage />
    </>
  );
}
