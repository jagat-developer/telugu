"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./PhoneInput.module.css";

interface Country {
    name: string;
    code: string;
    dial_code: string;
    flag: string;
}

const countries: Country[] = [
    { name: "Canada", code: "CA", dial_code: "+1", flag: "🇨🇦" },
    { name: "United States", code: "US", dial_code: "+1", flag: "🇺🇸" },
    { name: "India", code: "IN", dial_code: "+91", flag: "🇮🇳" },
    { name: "United Kingdom", code: "GB", dial_code: "+44", flag: "🇬🇧" },
    { name: "Australia", code: "AU", dial_code: "+61", flag: "🇦🇺" },
    { name: "United Arab Emirates", code: "AE", dial_code: "+971", flag: "🇦🇪" },
    { name: "Singapore", code: "SG", dial_code: "+65", flag: "🇸🇬" },
    { name: "Germany", code: "DE", dial_code: "+49", flag: "🇩🇪" },
    { name: "France", code: "FR", dial_code: "+33", flag: "🇫🇷" },
    // Add more common countries or import a full list
];

interface PhoneInputProps {
    value: string;
    onChange: (fullNumber: string) => void;
    disabled?: boolean;
    required?: boolean;
}

export default function PhoneInput({ value, onChange, disabled, required }: PhoneInputProps) {
    const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]); // Default to Canada
    const [phoneNumber, setPhoneNumber] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // IP-based country detection
        const detectCountry = async () => {
            try {
                const response = await fetch("https://ipapi.co/json/");
                const data = await response.json();
                if (data.country_code) {
                    const detected = countries.find(c => c.code === data.country_code);
                    if (detected) setSelectedCountry(detected);
                }
            } catch (error) {
                console.error("Failed to detect country:", error);
            }
        };
        detectCountry();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/\D/g, "");
        setPhoneNumber(val);
        onChange(`${selectedCountry.dial_code}${val}`);
    };

    const handleCountrySelect = (country: Country) => {
        setSelectedCountry(country);
        setIsOpen(false);
        setSearchTerm("");
        onChange(`${country.dial_code}${phoneNumber}`);
    };

    const filteredCountries = countries.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.dial_code.includes(searchTerm)
    );

    return (
        <div className={styles.phoneInputContainer}>
            <div className={styles.countrySelector} ref={dropdownRef}>
                <button
                    type="button"
                    className={styles.selectorButton}
                    onClick={() => !disabled && setIsOpen(!isOpen)}
                    disabled={disabled}
                >
                    <span className={styles.flag}>{selectedCountry.flag}</span>
                    <span>{selectedCountry.dial_code}</span>
                    <span>{isOpen ? "▴" : "▾"}</span>
                </button>

                {isOpen && (
                    <div className={styles.dropdown}>
                        <div className={styles.searchWrapper}>
                            <input
                                type="text"
                                className={styles.searchInput}
                                placeholder="Search country..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <div className={styles.countryList}>
                            {filteredCountries.map((country) => (
                                <div
                                    key={country.code}
                                    className={`${styles.countryOption} ${selectedCountry.code === country.code ? styles.selected : ""}`}
                                    onClick={() => handleCountrySelect(country)}
                                >
                                    <span className={styles.flag}>{country.flag}</span>
                                    <span className={styles.countryName}>{country.name}</span>
                                    <span className={styles.dialCode}>{country.dial_code}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <input
                type="tel"
                className={styles.inputField}
                placeholder="Phone number"
                value={phoneNumber}
                onChange={handlePhoneChange}
                disabled={disabled}
                required={required}
            />
        </div>
    );
}
