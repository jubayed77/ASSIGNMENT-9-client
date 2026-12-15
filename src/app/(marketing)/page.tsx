import HowItWorks from "@/components/home/how-it-works";
import MostPopularTution from "@/components/home/most-popular-tution";
import NewArrivalTuitions from "@/components/home/new-arivel-tution-post";
import TopStats from "@/components/home/topstats";
import { RoleBanner } from "@/components/RoleBanner";


export default function Home() {
  return (
    <>
      <section className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 md:py-12">
        <RoleBanner />
      </section>
      <NewArrivalTuitions />

      <MostPopularTution />
      <HowItWorks />
      <TopStats />


    </>

  );
}
