"use client";

import { useState, useTransition, useEffect } from "react";
import { FaXmark, FaPlus } from "react-icons/fa6";
import styles from "./Modals.module.css";
import { adminCreateListing } from "@/lib/actions/admin-listings";

interface AddListingModalProps {
    isOpen: boolean;
    onClose: () => void;
    userId: string;
    categories: any[];
}

export default function AddListingModal({ isOpen, onClose, userId, categories }: AddListingModalProps) {
    const [isPending, startTransition] = useTransition();
    const [selectedCatId, setSelectedCatId] = useState("");
    const [subCategories, setSubCategories] = useState<any[]>([]);

    useEffect(() => {
        if (selectedCatId) {
            const cat = categories.find(c => c.id === selectedCatId);
            setSubCategories(cat?.subCategories || []);
        } else {
            setSubCategories([]);
        }
    }, [selectedCatId, categories]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        const data = {
            title: formData.get("title") as string,
            description: formData.get("description") as string,
            price: formData.get("price") ? Number(formData.get("price")) : null,
            price_type: "amount",
            category_id: selectedCatId,
            sub_category_label: formData.get("sub_category") as string,
            contact_email: formData.get("contact_email") as string,
            contact_phone: formData.get("contact_phone") as string,
            contact_name: formData.get("contact_name") as string,
            city: formData.get("city") as string || "Toronto",
            province_code: "ON",
            status: "active",
        };

        startTransition(async () => {
            const result = await adminCreateListing(userId, data);
            if (result.success) {
                onClose();
            } else {
                alert("Failed to create listing: " + result.error);
            }
        });
    };

    if (!isOpen) return null;

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <h2 className={styles.title}>Add New Listing</h2>
                    <button onClick={onClose} className={styles.closeBtn}>
                        <FaXmark />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label htmlFor="category">Category</label>
                        <select 
                            id="category" 
                            required 
                            value={selectedCatId} 
                            onChange={(e) => setSelectedCatId(e.target.value)}
                        >
                            <option value="">Select Category</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="sub_category">Sub Category</label>
                        <select id="sub_category" name="sub_category" required>
                            <option value="">Select Sub Category</option>
                            {subCategories.map(sc => (
                                <option key={sc.id} value={sc.label}>{sc.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="title">Title</label>
                        <input id="title" name="title" required placeholder="Listing title" />
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="description">Description</label>
                        <textarea id="description" name="description" rows={3} placeholder="Listing description" />
                    </div>

                    <div className={styles.row}>
                        <div className={styles.formGroup}>
                            <label htmlFor="price">Price ($)</label>
                            <input id="price" name="price" type="number" placeholder="0.00" />
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="city">City</label>
                            <input id="city" name="city" placeholder="Toronto" defaultValue="Toronto" />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="contact_name">Contact Name</label>
                        <input id="contact_name" name="contact_name" placeholder="Business or Name" />
                    </div>

                    <div className={styles.row}>
                        <div className={styles.formGroup}>
                            <label htmlFor="contact_email">Contact Email</label>
                            <input id="contact_email" name="contact_email" type="email" placeholder="email@example.com" />
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="contact_phone">Contact Phone</label>
                            <input id="contact_phone" name="contact_phone" placeholder="Phone number" />
                        </div>
                    </div>

                    <div className={styles.footer}>
                        <button type="button" onClick={onClose} className={styles.cancelBtn}>
                            Cancel
                        </button>
                        <button type="submit" disabled={isPending} className={styles.submitBtn}>
                            {isPending ? "Creating..." : "Create Listing"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
