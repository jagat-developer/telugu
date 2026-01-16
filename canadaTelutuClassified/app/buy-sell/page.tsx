import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "../category.module.css";

export default function BuySellPage() {
    return (
        <>
            <Navbar />
            <main className={styles.container}>
                <div className={styles.header}>
                    <h1 className={`${styles.title} gradient-text`}>Buy & Sell</h1>
                    <p className={styles.description}>
                        Find the best deals on electronics, vehicles, furniture, and more within the Canadian Telugu community.
                    </p>
                </div>

                <div className={styles.placeholder}>
                    <div className={styles.placeholderIcon}>🛒</div>
                    <h3>Listings coming soon!</h3>
                    <p>We are currently setting up the marketplace. Check back soon to see the latest community listings.</p>
                </div>
            </main>
            <Footer />
        </>
    );
}
