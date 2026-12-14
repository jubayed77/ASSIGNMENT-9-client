import BannerPage from "@/components/home/banner";
import HowItWorks from "@/components/home/how-it-works";
import MostPopularTution from "@/components/home/most-popular-tution";
import NewArrivalTuitions from "@/components/home/new-arivel-tution-post";
import TopStats from "@/components/home/topstats";


export default function Home() {
  return (
    <><BannerPage />
      <NewArrivalTuitions />

      <MostPopularTution />
      <HowItWorks />
      <TopStats />


    </>

  );
}
