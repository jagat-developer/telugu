"use client";

import styles from "./Hero.module.css";

export default function Hero() {
    return (
        <section className={styles.sectionWrapper}>
            <div className="container" style={{ padding: 0 }}> {/* Custom container handling */}
                <div className={styles.hero}>
                    <div className={styles.overlay}></div>
                    <div className={styles.content}>
                        {/* Content removed as requested */}
                    </div>
                </div>
            </div>
        </section>
    );
}
