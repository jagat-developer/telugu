"use client";

import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "./PostAd.module.css";
import { useAppContext } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/categoriesData";

type Phase = "category" | "details";

export default function PostAdPage() {
    const router = useRouter();
    const { addListing } = useAppContext();

    // Phase State
    const [phase, setPhase] = useState<Phase>("category");

    // Phase 1: Category Selection
    const [selectedCatId, setSelectedCatId] = useState("");
    const [selectedSubCatLabel, setSelectedSubCatLabel] = useState("");
    const [selectedSubItemLabel, setSelectedSubItemLabel] = useState("");

    // Phase 2: Form Details
    const [adType, setAdType] = useState("offering");
    const [forSaleBy, setForSaleBy] = useState("owner");
    const [itemCondition, setItemCondition] = useState("");
    const [adTitle, setAdTitle] = useState("");
    const [description, setDescription] = useState("");
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState("");

    // Price
    const [priceType, setPriceType] = useState("amount");
    const [priceAmount, setPriceAmount] = useState("");

    // Contact
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("contact.startupapps@gmail.com");

    const [selectedPromotions, setSelectedPromotions] = useState<string[]>([]);

    const promoFeatures = [
        { id: "top", label: "Top Ad", price: 15.95, duration: "7 days" },
        { id: "highlight", label: "Highlight Ad", price: 3.95, duration: "7 days" },
        { id: "urgent", label: "Urgent Ad", price: 9.95, duration: "7 days" },
        { id: "gallery", label: "Homepage Gallery", price: 27.95, duration: "7 days" },
        { id: "website", label: "Website URL", price: 4.95, duration: "60 days" },
    ];

    const totalPrice = useMemo(() => {
        const promosSum = selectedPromotions.reduce((sum, id) => {
            const feature = promoFeatures.find(f => f.id === id);
            return sum + (feature?.price || 0);
        }, 0);
        return promosSum.toFixed(2);
    }, [selectedPromotions]);

    const currentCategory = useMemo(() =>
        CATEGORIES.find(c => c.id === selectedCatId),
        [selectedCatId]);

    const subCategories = currentCategory?.subCategories || [];
    const currentSubCategory = useMemo(() =>
        subCategories.find(sc => sc.label === selectedSubCatLabel),
        [subCategories, selectedSubCatLabel]);

    const subItems = currentSubCategory?.subItems || [];

    const isCategorySelectionComplete = useMemo(() => {
        if (!selectedCatId) return false;
        if (!selectedSubCatLabel) return false;
        if (subItems.length > 0 && !selectedSubItemLabel) return false;
        return true;
    }, [selectedCatId, selectedSubCatLabel, subItems, selectedSubItemLabel]);

    useEffect(() => {
        if (isCategorySelectionComplete && phase === "category") {
            const timer = setTimeout(() => {
                setPhase("details");
            }, 800);
            return () => clearTimeout(timer);
        }
    }, [isCategorySelectionComplete, phase]);

    const handleAddTag = () => {
        if (tagInput.trim() && tags.length < 5) {
            setTags([...tags, tagInput.trim()]);
            setTagInput("");
        }
    };

    const handlePublish = () => {
        if (!adTitle) {
            alert("Please enter an ad title.");
            return;
        }

        const finalPrice = priceType === "amount" ? `$${priceAmount}` :
            priceType === "free" ? "Free" :
                priceType === "contact" ? "Please Contact" : "Swap/Trade";

        const newListing = {
            id: `listing-${Date.now()}`,
            image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800",
            price: finalPrice,
            time: "Just now",
            title: adTitle,
            description: description || "No description provided.",
            location: "Toronto, ON",
            category: currentCategory?.label || "Other",
            subCategory: selectedSubCatLabel,
            subItem: selectedSubItemLabel,
            actionType: "Contact Seller" as const
        };

        addListing(newListing);
        router.push("/dashboard?tab=my-ads");
    };

    const renderPhase1 = () => (
        <section className={styles.card}>
            <div className={styles.stepHeader}>
                <div className={styles.stepNumber}>1</div>
                <h2>Select Category</h2>
            </div>

            <div className={styles.categoryGrid}>
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat.id}
                        className={`${styles.catBtn} ${selectedCatId === cat.id ? styles.catBtnActive : ""}`}
                        onClick={() => {
                            setSelectedCatId(cat.id);
                            setSelectedSubCatLabel("");
                            setSelectedSubItemLabel("");
                        }}
                    >
                        <span className={styles.catIcon}>{cat.icon}</span>
                        <span className={styles.catLabel}>{cat.label}</span>
                    </button>
                ))}
            </div>

            {selectedCatId && (
                <div className={styles.dropdownContainer}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Sub-Category</label>
                        <select
                            className={styles.select}
                            value={selectedSubCatLabel}
                            onChange={(e) => {
                                setSelectedSubCatLabel(e.target.value);
                                setSelectedSubItemLabel("");
                            }}
                        >
                            <option value="">- Select a sub-category -</option>
                            {subCategories.map((sub, idx) => (
                                <option key={idx} value={sub.label}>{sub.label}</option>
                            ))}
                        </select>
                    </div>

                    {selectedSubCatLabel && subItems.length > 0 && (
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Select Specific Item</label>
                            <select
                                className={styles.select}
                                value={selectedSubItemLabel}
                                onChange={(e) => setSelectedSubItemLabel(e.target.value)}
                            >
                                <option value="">- Select specific type -</option>
                                {subItems.map((item, idx) => (
                                    <option key={idx} value={item}>{item}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {selectedSubCatLabel && subItems.length === 0 && (
                        <div style={{ marginTop: '1rem', color: '#22c55e', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '1.2rem' }}>✓</span> Category set. Transitioning to details...
                        </div>
                    )}
                </div>
            )}
        </section>
    );

    const renderPhase2 = () => (
        <div className={styles.detailsLayout}>
            <div className={styles.mainForm}>
                <section className={styles.card}>
                    <div className={styles.stepHeader}>
                        <div className={styles.stepNumber}>1</div>
                        <h2>Ad Details</h2>
                    </div>

                    <div className={styles.formGrid}>
                        <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', background: '#f8fafc', padding: '12px 16px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.9rem', color: '#475569' }}>
                                    <strong>Category:</strong> {currentCategory?.label} &gt; {selectedSubCatLabel} {selectedSubItemLabel && `> ${selectedSubItemLabel}`}
                                </div>
                                <button className={styles.btnSec} style={{ padding: '4px 12px', fontSize: '0.8rem' }} onClick={() => setPhase("category")}>Change category</button>
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Ad Type</label>
                            <div className={styles.radioGroup}>
                                <label className={styles.radioOption}>
                                    <input type="radio" name="adType" value="offering" checked={adType === "offering"} onChange={() => setAdType("offering")} className={styles.radioInput} />
                                    <span>I'm offering</span>
                                </label>
                                <label className={styles.radioOption}>
                                    <input type="radio" name="adType" value="wanted" checked={adType === "wanted"} onChange={() => setAdType("wanted")} className={styles.radioInput} />
                                    <span>I want to find</span>
                                </label>
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>For Sale By</label>
                            <div className={styles.radioGroup}>
                                <label className={styles.radioOption}>
                                    <input type="radio" name="saleBy" value="owner" checked={forSaleBy === "owner"} onChange={() => setForSaleBy("owner")} className={styles.radioInput} />
                                    <span>Owner</span>
                                </label>
                                <label className={styles.radioOption}>
                                    <input type="radio" name="saleBy" value="business" checked={forSaleBy === "business"} onChange={() => setForSaleBy("business")} className={styles.radioInput} />
                                    <span>Business</span>
                                </label>
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Condition</label>
                            <select className={styles.select} value={itemCondition} onChange={(e) => setItemCondition(e.target.value)}>
                                <option value="">- Select -</option>
                                <option value="new">New</option>
                                <option value="used_like_new">Used - Like New</option>
                                <option value="used_good">Used - Good</option>
                                <option value="used_fair">Used - Fair</option>
                            </select>
                        </div>

                        <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                            <label className={styles.label}>Ad title</label>
                            <input type="text" className={styles.input} value={adTitle} onChange={(e) => setAdTitle(e.target.value)} />
                        </div>

                        <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                            <label className={styles.label}>Description</label>
                            <textarea className={styles.textarea} style={{ minHeight: '150px' }} value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
                        </div>
                    </div>
                </section>

                <section className={styles.card}>
                    <div className={styles.stepHeader}>
                        <div className={styles.stepNumber}>2</div>
                        <h2>Media</h2>
                    </div>
                    <div className={styles.mediaGrid}>
                        {[...Array(10)].map((_, idx) => (
                            <div key={idx} className={`${styles.mediaSlot} ${styles.mediaSlotEmpty}`}>
                                <span style={{ fontSize: '1.5rem', color: '#cbd5e1' }}>+</span>
                            </div>
                        ))}
                    </div>
                    <button className={styles.promoMainBtn} style={{ width: 'auto', padding: '10px 24px', marginTop: '1.5rem' }}>Select Images</button>
                </section>

                <section className={styles.card}>
                    <div className={styles.stepHeader}>
                        <div className={styles.stepNumber}>3</div>
                        <h2>Location</h2>
                    </div>
                    <div className={styles.locationWrapper}>
                        <div className={styles.locationFields}>
                            <label className={styles.label}>Postal code or street address</label>
                            <input type="text" className={styles.input} defaultValue="Toronto, ON" />
                        </div>
                        <div className={styles.mapContainer}>
                            <img src="https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/-79.3832,43.6532,12,0/600x400?access_token=pk.eyJ1IjoiYm9vdHN0cmFwIiwiYSI6ImNrYmt" alt="Map" className={styles.mapImg} />
                        </div>
                    </div>
                </section>

                <section className={styles.card}>
                    <div className={styles.stepHeader}>
                        <div className={styles.stepNumber}>4</div>
                        <h2>Price</h2>
                    </div>
                    <div className={styles.radioGroup}>
                        <label className={styles.radioOption}>
                            <input type="radio" name="price" value="amount" checked={priceType === "amount"} onChange={() => setPriceType("amount")} />
                            <span>$</span>
                            <input type="text" className={styles.input} style={{ width: '120px' }} disabled={priceType !== "amount"} value={priceAmount} onChange={(e) => setPriceAmount(e.target.value)} />
                        </label>
                        <label className={styles.radioOption}>
                            <input type="radio" name="price" value="free" checked={priceType === "free"} onChange={() => setPriceType("free")} />
                            <span>Free</span>
                        </label>
                    </div>
                </section>

                <section className={styles.card}>
                    <div className={styles.stepHeader}>
                        <div className={styles.stepNumber}>5</div>
                        <h2>Contact Information</h2>
                    </div>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Email</label>
                            <input type="email" className={styles.input} value={email} readOnly style={{ background: '#f1f5f9' }} />
                        </div>
                    </div>
                </section>

                <div className={styles.actions}>
                    <button className={styles.btnPri} onClick={handlePublish}>🚀 Post Your Ad Now</button>
                </div>
            </div>

            <aside className={styles.promoSidebar}>
                <h4>Recommended</h4>
                <div style={{ background: '#fef3c7', padding: '1rem', borderRadius: '8px' }}>
                    <p style={{ fontSize: '0.8rem' }}>Boost your ad visibility with features.</p>
                </div>
            </aside>
        </div>
    );

    return (
        <div className={styles.pageWrapper}>
            <Navbar />
            <main className={styles.page}>
                <div className="container" style={{ maxWidth: phase === "details" ? "1200px" : "900px" }}>
                    <div className={styles.header}>
                        <h1>{phase === "category" ? "Post a New Ad" : "Enter Ad Details"}</h1>
                    </div>
                    <div className={styles.formContainer}>
                        {phase === "category" ? renderPhase1() : renderPhase2()}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
