"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { useRouter } from "next/navigation";
import PhoneInput from "@/components/PhoneInput";
import { useAppContext } from "@/context/AppContext";
import { supabase } from "@/lib/supabase";

type AuthMode = "email" | "phone";

export default function SignupPage() {
    const [mode, setMode] = useState<AuthMode>("email");
    const [showPassword, setShowPassword] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
    const [countryCode, setCountryCode] = useState("ca");
    const router = useRouter();
    const { showAlert } = useAppContext();

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !acceptedTerms || !acceptedPrivacy) {
            setError("Please fill in your name and accept the terms and conditions.");
            return;
        }

        // Phone validation
        const rawPhone = phone.replace(/\D/g, "");
        if (countryCode === "in") {
            // India numbers should be 10 digits after +91
            const digitsOnly = rawPhone.replace(/^91/, "");
            if (digitsOnly.length !== 10) {
                setError("Please enter a valid 10-digit mobile number for India.");
                return;
            }
        } else if (countryCode === "ca" || countryCode === "us") {
            // Canada/US numbers should be 10 digits after +1
            const digitsOnly = rawPhone.replace(/^1/, "");
            if (digitsOnly.length !== 10) {
                setError("Please enter a valid 10-digit phone number.");
                return;
            }
        } else {
            // Generic validation for other countries - at least 7 digits
            if (rawPhone.length < 7) {
                setError("Please enter a valid phone number.");
                return;
            }
        }
        setLoading(true);
        setError(null);

        try {
            const { error: otpError } = await supabase.auth.signInWithOtp({
                phone,
                options: {
                    data: {
                        full_name: name,
                    }
                }
            });
            if (otpError) throw otpError;
            setOtpSent(true);
        } catch (err: any) {
            setError(err.message || "Failed to send OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { error: verifyError } = await supabase.auth.verifyOtp({
                phone,
                token: otp,
                type: 'sms',
            });
            if (verifyError) throw verifyError;

            // After verification, we should ensure metadata is set if it wasn't captured correctly
            // during signup (though Supabase usually handles this via signInWithOtp options)
            await supabase.auth.updateUser({
                data: { full_name: name }
            });

            router.push("/");
        } catch (err: any) {
            setError(err.message || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleEmailSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!acceptedTerms || !acceptedPrivacy) {
            setError("Please accept the terms and conditions.");
            return;
        }
        setLoading(true);
        setError(null);

        try {
            const { error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: name,
                    }
                }
            });

            if (signUpError) throw signUpError;

            // Success - redirect or show message
            showAlert("Confirmation Sent", "Check your email for confirmation link!");
            router.push("/login");
        } catch (err: any) {
            setError(err.message || "Failed to sign up");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className={styles.signupSection}>
            <div className={styles.signupCard}>
                <div className={styles.header}>
                    <h1>Create an Account</h1>
                    <p>Join the Canada Telugu Classifieds community today to start posting and browsing ads.</p>
                </div>

                <div className={styles.modeToggle}>
                    <button
                        className={`${styles.toggleBtn} ${mode === "email" ? styles.active : ""}`}
                        onClick={() => { setMode("email"); setError(null); setOtpSent(false); }}
                    >
                        Email Signup
                    </button>
                    <button
                        className={`${styles.toggleBtn} ${mode === "phone" ? styles.active : ""}`}
                        onClick={() => { setMode("phone"); setError(null); }}
                    >
                        Phone Signup
                    </button>
                </div>

                {error && <div className={styles.errorMessage}>{error}</div>}

                <form className={styles.form} onSubmit={
                    mode === "email"
                        ? handleEmailSignup
                        : (otpSent ? handleVerifyOtp : handleSendOtp)
                }>
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Full Name</label>
                        <div className={styles.inputWrapper}>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder="e.g., Ravi Kumar"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {mode === "email" ? (
                        <>
                            <div className={styles.inputGroup}>
                                <label className={styles.label}>Email Address</label>
                                <div className={styles.inputWrapper}>
                                    <input
                                        type="email"
                                        className={styles.input}
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className={styles.inputGroup}>
                                <label className={styles.label}>Password</label>
                                <div className={styles.inputWrapper}>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        className={styles.input}
                                        placeholder="Enter a strong password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className={styles.eyeButton}
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? "👁️" : "👁️‍🗨️"}
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className={styles.inputGroup}>
                                <label className={styles.label}>Phone Number</label>
                                <PhoneInput
                                    value={phone}
                                    onChange={(fullNumber) => setPhone(fullNumber)}
                                    onCountryChange={(code) => setCountryCode(code.toLowerCase())}
                                    disabled={otpSent}
                                    required
                                />
                            </div>

                            {otpSent && (
                                <div className={styles.inputGroup}>
                                    <label className={styles.label}>Enter OTP</label>
                                    <div className={styles.inputWrapper}>
                                        <input
                                            type="text"
                                            className={styles.input}
                                            placeholder="XXXXXX"
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value.slice(0, 6))}
                                            maxLength={6}
                                            required
                                        />
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <div className={styles.checkboxContainer}>
                        <div className={styles.checkboxRow}>
                            <input
                                type="checkbox"
                                id="terms"
                                className={styles.checkbox}
                                checked={acceptedTerms}
                                onChange={(e) => setAcceptedTerms(e.target.checked)}
                                required
                            />
                            <label htmlFor="terms" className={styles.checkboxLabel}>
                                I accept the <Link href="/terms" target="_blank" className={styles.link}>Terms and Conditions</Link> and represent that I am of legal age.
                            </label>
                        </div>
                        <div className={styles.checkboxRow}>
                            <input
                                type="checkbox"
                                id="privacy"
                                className={styles.checkbox}
                                checked={acceptedPrivacy}
                                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                                required
                            />
                            <label htmlFor="privacy" className={styles.checkboxLabel}>
                                I have read and agree to the <Link href="/privacy-policy" target="_blank" className={styles.link}>Privacy Policy</Link> regarding my data.
                            </label>
                        </div>
                    </div>

                    <button type="submit" className={styles.signupButton} disabled={loading}>
                        {loading
                            ? "Please wait..."
                            : (mode === "email"
                                ? "Sign Up →"
                                : (otpSent ? "Verify OTP" : "Send OTP"))}
                    </button>

                    {mode === "phone" && otpSent && (
                        <button
                            type="button"
                            className={styles.resendBtn}
                            onClick={() => setOtpSent(false)}
                        >
                            Change Phone Number
                        </button>
                    )}
                </form>

                <div className={styles.footer}>
                    Already have an account? <Link href="/login" className={styles.loginLink}>Login here</Link>
                </div>
            </div>
        </section>
    );
}
