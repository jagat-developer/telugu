import styles from "./MainFeed.module.css";
import ListingCard from "./ListingCard";

const freshFinds = [
    { id: "5", image: "/listing-3.png", price: "$1,200", title: "Gaming PC - High Specs", location: "Markham, ON", time: "15m ago" },
    { id: "6", image: "/listing-1.png", price: "$850/mo", title: "Room for Rent near College", location: "North York, ON", time: "1h ago" },
    { id: "7", image: "/listing-4.png", price: "$800", title: "Nike Sneakers Size 10", location: "Toronto, ON", time: "3h ago" },
    { id: "8", image: "/listing-2.png", price: "$12,000", title: "2015 Toyota Corolla", location: "Scarborough, ON", time: "2h ago" },
    { id: "9", image: "/listing-1.png", price: "$500", title: "iPhone 13 Pro Max", location: "Mississauga, ON", time: "6h ago" },
    { id: "10", image: "/listing-3.png", price: "$300", title: "Used Sofa Set", location: "Brampton, ON", time: "1d ago" },
];

export default function MainFeed() {
    return (
        <section className={styles.section}>
            <div className="container">
                <div className={styles.layout}>
                    {/* Sidebar */}
                    <aside className={styles.sidebar}>
                        <div className={styles.filterCard}>
                            <div className={styles.filterHeader}>
                                <h3>Filters</h3>
                                <button className={styles.reset}>Reset</button>
                            </div>

                            <div className={styles.filterGroup}>
                                <h4>Category</h4>
                                <label><input type="checkbox" /> Real Estate</label>
                                <label><input type="checkbox" /> Buy/Sell</label>
                                <label><input type="checkbox" /> Services</label>
                                <label><input type="checkbox" /> Jobs</label>
                                <label><input type="checkbox" /> Events</label>
                            </div>

                            <div className={styles.filterGroup}>
                                <h4>Price Range</h4>
                                <div className={styles.priceInputs}>
                                    <input type="text" placeholder="Min" />
                                    <span>-</span>
                                    <input type="text" placeholder="Max" />
                                </div>
                            </div>
                        </div>

                        <div className={styles.adPlaceholder}>
                            Advertisement
                        </div>
                    </aside>

                    {/* Main Grid */}
                    <div className={styles.mainContent}>
                        <div className={styles.contentHeader}>
                            <h2>Fresh Finds</h2>
                            <div className={styles.sort}>
                                <span>Sort by:</span>
                                <select>
                                    <option>Newest First</option>
                                    <option>Price: Low to High</option>
                                    <option>Price: High to Low</option>
                                </select>
                            </div>
                        </div>

                        <div className={styles.grid}>
                            {freshFinds.map((item, idx) => (
                                <ListingCard key={idx} {...item} />
                            ))}
                        </div>

                        <button className={styles.loadMore}>Load More Listings</button>
                    </div>
                </div>
            </div>
        </section>
    );
}
