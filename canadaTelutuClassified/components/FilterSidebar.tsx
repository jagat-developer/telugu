"use client";

import { useState } from "react";
import styles from "./FilterSidebar.module.css";
import { findCategoryPath } from "@/lib/db/categories";
import { useAppContext } from "@/context/AppContext";
import Link from "next/link";

interface FilterSidebarProps {
    currentQuery?: string;
}

export default function FilterSidebar({ currentQuery = "" }: FilterSidebarProps) {
    const { categories } = useAppContext();
    const [expandedGroups, setExpandedGroups] = useState<string[]>(["category", "location", "price", "condition"]);
    const path = findCategoryPath(categories, currentQuery);

    const toggleGroup = (group: string) => {
        setExpandedGroups(prev =>
            prev.includes(group) ? prev.filter(g => g !== group) : [...prev, group]
        );
    };

    const isExpanded = (group: string) => expandedGroups.includes(group);

    const renderCategoryTree = () => {
        if (!path?.category) {
            // Root view: Show all top-level categories
            return (
                <div className={styles.categoryNav}>
                    <Link href="/real-estate" className={`${styles.navItem} ${styles.level0} ${!currentQuery ? styles.activeLink : ""}`}>
                        All Categories
                    </Link>
                    {categories.map(cat => (
                        <Link
                            key={cat.id}
                            href={`/real-estate?q=${cat.label}`}
                            className={`${styles.navItem} ${styles.level1} ${currentQuery.toLowerCase() === cat.label.toLowerCase() ? styles.activeLink : ""}`}
                        >
                            {cat.label}
                        </Link>
                    ))}
                </div>
            );
        }

        // Deep view: Show hierarchy
        return (
            <div className={styles.categoryNav}>
                <Link href="/real-estate" className={`${styles.navItem} ${styles.level0}`}>
                    All Categories
                </Link>

                {/* Category Level */}
                <Link
                    href={`/real-estate?q=${path.category.label}`}
                    className={`${styles.navItem} ${styles.level1} ${!path.subCategory ? styles.activeLink : ""}`}
                >
                    {path.category.label}
                </Link>

                {/* SubCategory Level */}
                {path.subCategory && (
                    <Link
                        href={`/real-estate?q=${path.subCategory.label}`}
                        className={`${styles.navItem} ${styles.level2} ${!path.subItem ? styles.activeLink : ""}`}
                    >
                        {path.subCategory.label}
                    </Link>
                )}

                {/* SubItems or Sibling SubItems */}
                {path.subCategory && (
                    <div className={styles.subItemsList}>
                        {path.subCategory.subItems?.map(item => (
                            <Link
                                key={item}
                                href={`/real-estate?q=${item}`}
                                className={`${styles.navItem} ${styles.level3} ${path.subItem?.toLowerCase() === item.toLowerCase() ? styles.activeLink : ""}`}
                            >
                                {item}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <aside className={styles.sidebar}>
            <div className={styles.header}>
                <h3>Filters</h3>
                <Link href="/real-estate" className={styles.clearAll}>Clear all</Link>
            </div>

            {/* Category Group */}
            <div className={styles.group}>
                <div className={styles.groupHeader} onClick={() => toggleGroup("category")}>
                    <h4>Category</h4>
                    <svg className={`${styles.chevron} ${isExpanded("category") ? styles.expanded : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                {isExpanded("category") && (
                    <div className={styles.groupContent}>
                        {renderCategoryTree()}
                    </div>
                )}
            </div>

            {/* Location Group */}
            <div className={styles.group}>
                <div className={styles.groupHeader} onClick={() => toggleGroup("location")}>
                    <h4>Location</h4>
                    <svg className={`${styles.chevron} ${isExpanded("location") ? styles.expanded : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                {isExpanded("location") && (
                    <div className={styles.groupContent}>
                        <div className={styles.searchField}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            <input type="text" placeholder="City or Postal Code" />
                        </div>
                        <label className={styles.checkboxLabel}>
                            <input type="checkbox" defaultChecked />
                            <span className={styles.checkmark}></span>
                            Toronto, ON
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input type="checkbox" />
                            <span className={styles.checkmark}></span>
                            Brampton, ON
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input type="checkbox" />
                            <span className={styles.checkmark}></span>
                            Mississauga, ON
                        </label>
                    </div>
                )}
            </div>

            {/* Price Range Group */}
            <div className={styles.group}>
                <div className={styles.groupHeader} onClick={() => toggleGroup("price")}>
                    <h4>Price Range</h4>
                    <svg className={`${styles.chevron} ${isExpanded("price") ? styles.expanded : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                {isExpanded("price") && (
                    <div className={styles.groupContent}>
                        <div className={styles.priceInputs}>
                            <div className={styles.priceField}>
                                <span>$</span>
                                <input type="number" placeholder="Min" />
                            </div>
                            <span className={styles.dash}>-</span>
                            <div className={styles.priceField}>
                                <span>$</span>
                                <input type="number" placeholder="Max" />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Condition Group */}
            <div className={styles.group}>
                <div className={styles.groupHeader} onClick={() => toggleGroup("condition")}>
                    <h4>Condition</h4>
                    <svg className={`${styles.chevron} ${isExpanded("condition") ? styles.expanded : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                {isExpanded("condition") && (
                    <div className={styles.groupContent}>
                        {/* Add condition filters if needed */}
                    </div>
                )}
            </div>
        </aside>
    );
}
