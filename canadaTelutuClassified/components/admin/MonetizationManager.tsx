"use client";

import { useState, useEffect } from "react";
import { FaPlus, FaTrophy, FaLayerGroup, FaEdit, FaTrash, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import styles from "./MonetizationManager.module.css";
import { MonetizationPlan, getMonetizationPlans, deletePlan } from "@/lib/actions/admin-plans";
import { getSettings, updateSettings, SiteSettings } from "@/app/(admin)/admin/settings/actions";
import MonetizationPlanModal from "./MonetizationPlanModal";

export default function MonetizationManager() {
    const [plans, setPlans] = useState<MonetizationPlan[]>([]);
    const [settings, setSettings] = useState<SiteSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [savingSettings, setSavingSettings] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState<MonetizationPlan | null>(null);

    // Global settings state
    const [globalFreeLimit, setGlobalFreeLimit] = useState(0);
    const [globalFreeImgLimit, setGlobalFreeImgLimit] = useState(5);

    useEffect(() => {
        loadPlans();
    }, []);

    const loadPlans = async () => {
        setLoading(true);
        try {
            const [plansData, settingsData] = await Promise.all([
                getMonetizationPlans(),
                getSettings()
            ]);
            setPlans(plansData);
            setSettings(settingsData);
            if (settingsData) {
                setGlobalFreeLimit(settingsData.global_free_limit || 0);
                setGlobalFreeImgLimit(settingsData.global_free_image_limit || 5);
            }
        } catch (error) {
            console.error("Error loading monetization data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveGlobalSettings = async () => {
        setSavingSettings(true);
        try {
            await updateSettings({
                global_free_limit: globalFreeLimit,
                global_free_image_limit: globalFreeImgLimit
            });
            alert("Global settings updated successfully");
        } catch (error) {
            console.error("Error updating global settings:", error);
            alert("Failed to update global settings");
        } finally {
            setSavingSettings(false);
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

            <section className={styles.globalSettings}>
                <h3 className={styles.globalTitle}><FaCheckCircle color="#c5a059" /> Global Limits (Site-wide)</h3>
                <div className={styles.globalGrid}>
                    <div className={styles.inputGroup}>
                        <label className={styles.statLabel}>Global Free Listings</label>
                        <input
                            type="number"
                            className={styles.statValue}
                            style={{ border: '1px solid #e5e7eb', padding: '0.5rem', borderRadius: '0.375rem', width: '100%' }}
                            value={globalFreeLimit}
                            onChange={(e) => setGlobalFreeLimit(parseInt(e.target.value) || 0)}
                        />
                    </div>
                    <div className={styles.inputGroup}>
                        <label className={styles.statLabel}>Global Free Image Limit</label>
                        <input
                            type="number"
                            className={styles.statValue}
                            style={{ border: '1px solid #e5e7eb', padding: '0.5rem', borderRadius: '0.375rem', width: '100%' }}
                            value={globalFreeImgLimit}
                            onChange={(e) => setGlobalFreeImgLimit(parseInt(e.target.value) || 0)}
                        />
                    </div>
                    <button
                        className={styles.saveBtn}
                        onClick={handleSaveGlobalSettings}
                        disabled={savingSettings}
                    >
                        {savingSettings ? "Saving..." : "Save Global Settings"}
                    </button>
                </div>
            </section>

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
                                    <span className={styles.statLabel}>Price per Listing</span>
                                    <span className={styles.statValue}>${plan.listing_price.toFixed(2)}</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Max Image Limit</span>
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
