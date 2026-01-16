import ListingCard from "./ListingCard";
import styles from "./FeaturedListings.module.css";

const featuredItems = [
    { id: "1", image: "/listing-1.png", price: "$1,800/mo", title: "2BHK Basement for Rent", location: "Brampton, ON", time: "2d ago" },
    { id: "2", image: "/listing-2.png", price: "$18,500", title: "2018 Honda Civic EX", location: "Mississauga, ON", time: "4h ago" },
    { id: "3", image: "/listing-1.png", price: "$22/hr", title: "Admin Assistant Needed", location: "Scarborough, ON", time: "1d ago" },
    { id: "4", image: "/listing-2.png", price: "Contact", title: "Professional Plumbing...", location: "Etobicoke, ON", time: "5h ago" },
];

export default function FeaturedListings() {
    return (
        <section className={styles.section}>
            <div className="container">
                <div className="section-title">
                    <h2>Featured Listings</h2>
                    <a href="#" className="view-all">View all →</a>
                </div>
                <div className={styles.grid}>
                    {featuredItems.map((item, idx) => (
                        <ListingCard key={idx} {...item} isFeatured />
                    ))}
                </div>
            </div>
        </section>
    );
}
