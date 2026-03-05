"use client";

import { useState, useEffect } from "react";
import { FaPlus, FaTrophy, FaLayerGroup, FaEdit, FaTrash, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import styles from "./MonetizationManager.module.css";
import { MonetizationPlan, getMonetizationPlans, deletePlan } from "@/lib/actions/admin-plans";
import MonetizationPlanModal from "./MonetizationPlanModal";

export default function MonetizationManager() {
    const [plans, setPlans] = useState<MonetizationPlan[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState<MonetizationPlan | null>(null);

    useEffect(() => {
        loadPlans();
    }, []);

    const loadPlans = async () => {
        setLoading(true);
        try {
            const data = await getMonetizationPlans();
            setPlans(data);
        } catch (error) {
            console.error("Error loading plans:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingPlan(null);
        setIsModalOpen(true);
    };

    const handleEdit = (plan: MonetizationPlan) => {
        setEditingPlan(plan);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete the plan "${name}"? Categories assigned to this plan will revert to free mode.`)) return;

        try {
            await deletePlan(id);
            loadPlans();
        } catch (error) {
            console.error("Error deleting plan:", error);
            alert("Failed to delete plan");
        }
    };

    if (loading) {
        return <div className={styles.loading}>Loading plans...</div>;
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h2 className={styles.title}>Monetization Plans</h2>
                    <p className={styles.description}>Manage pricing tiers and their category coverage.</p>
                </div>
                <button className={styles.addBtn} onClick={handleAdd}>
                    <FaPlus /> Add New Plan
                </button>
            </header>

            <div className={styles.plansGrid}>
                {plans.length === 0 ? (
                    <div className={styles.emptyState}>
                        <FaTrophy className={styles.emptyIcon} />
                        <p className={styles.emptyText}>No monetization plans created yet.</p>
                        <button className={styles.addBtn} onClick={handleAdd} style={{ margin: '1rem auto' }}>
                            Create Your First Plan
                        </button>
                    </div>
                ) : (
                    plans.map(plan => (
                        <div key={plan.id} className={styles.planCard}>
                            <div className={styles.planHeader}>
                                <div className={styles.planName}>{plan.name}</div>
                                <div className={styles.planActions}>
                                    <button className={`${styles.iconBtn} ${styles.editBtn}`} onClick={() => handleEdit(plan)}>
                                        <FaEdit />
                                    </button>
                                    <button className={`${styles.iconBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(plan.id, plan.name)}>
                                        <FaTrash />
                                    </button>
                                </div>
                            </div>

                            <div className={styles.planStats}>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Free Listings</span>
                                    <span className={styles.statValue}>{plan.free_limit}</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Price per Listing</span>
                                    <span className={styles.statValue}>${plan.listing_price.toFixed(2)}</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Pkg Size</span>
                                    <span className={styles.statValue}>{plan.package_size} Ads</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Pkg Price</span>
                                    <span className={styles.statValue}>${plan.package_price.toFixed(2)}</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Free Img</span>
                                    <span className={styles.statValue}>{plan.free_image_limit}</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Paid Img</span>
                                    <span className={styles.statValue}>{plan.paid_image_limit}</span>
                                </div>
                            </div>

                            <div className={styles.planCoverage}>
                                <div className={styles.coverageTitle}>
                                    <FaLayerGroup size={14} /> Coverage
                                </div>
                                <div className={styles.catBadges}>
                                    {(plan.category_ids?.length || 0) > 0 ? (
                                        <span className={styles.catBadge}>{plan.category_ids?.length} Categories</span>
                                    ) : null}
                                    {(plan.sub_category_ids?.length || 0) > 0 ? (
                                        <span className={styles.catBadge}>{plan.sub_category_ids?.length} Subcategories</span>
                                    ) : null}
                                    {(!plan.category_ids?.length && !plan.sub_category_ids?.length) && (
                                        <span className={styles.catBadge} style={{ color: '#ef4444' }}>Not assigned</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {isModalOpen && (
                <MonetizationPlanModal
                    plan={editingPlan}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={loadPlans}
                />
            )}
        </div>
    );
}
