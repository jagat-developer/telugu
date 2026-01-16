import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "../category.module.css";

export default function ServicesPage() {
    return (
        <>
            <Navbar />
            <main className={styles.container}>
                <div className={styles.header}>
                    <h1 className={`${styles.title} gradient-text`}>Services</h1>
                    <p className={styles.description}>
                        Discover trusted Telugu professionals and service providers across Canada. From IT consulting to home-cooked meals.
                    </p>
                </div>

                <div className={styles.placeholder}>
                    <div className={styles.placeholderIcon}>🛠️</div>
                    <h3>Service directory coming soon!</h3>
                    <p>Local service providers are being verified and added to our directory. Stay tuned!</p>
                </div>
            </main>
            <Footer />
        </>
    );
}
