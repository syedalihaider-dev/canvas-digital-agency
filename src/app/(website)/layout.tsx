import Header from "@/components/Common/Header/Header";
import Footer from "@/components/Common/Footer/Footer";
import Preloader from "@/components/Common/Preloader/Preloader";
import SmoothScroll from "@/components/Common/SmoothScroll/SmoothScroll";
import CustomCursor from "@/components/Common/CustomCursor/CustomCursor";
import styles from "./layout.module.css";

/** Shared chrome for every marketing page (homepage now; inner pages later). */
export default function WebsiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <CustomCursor />
      <Header />
      <main id="main" className={styles.main}>
        {children}
      </main>
      <Footer />
    </>
  );
}
