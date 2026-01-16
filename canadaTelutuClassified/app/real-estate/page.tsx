import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "../category.module.css";

export default function RealEstatePage() {
    return (
        <>
            <Navbar />
            <main className={styles.container}>
                <div className={styles.header}>
                    <h1 className={`${styles.title} gradient-text`}>Real Estate</h1>
                    <p className={styles.description}>
                        Find rentals, shared accommodations, and housing opportunities in neighborhoods you'll love.
                    </p>
                </div>

                <div className={styles.placeholder}>
                    <div className={styles.placeholderIcon}>🏠</div>
                    <h3>Property listings coming soon!</h3>
                    <p>We're gathering the best housing options for the community. Listing will be live shortly.</p>
                </div>
            </main>
            <Footer />
        </>
    );
}
