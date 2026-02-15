"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import PhoneInput from "@/components/PhoneInput";

type AuthMode = "email" | "phone";

function LoginContent() {
    const [mode, setMode] = useState<AuthMode>("email");
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [countryCode, setCountryCode] = useState("ca");
    const router = useRouter();
    const searchParams = useSearchParams();
    const returnTo = searchParams.get("returnTo") || "/";
    const supabase = createClient();

    const handleEmailLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });
            if (signInError) throw signInError;
            router.push(returnTo);
        } catch (err: any) {
            setError(err.message || "Invalid login credentials");
        } finally {
            setLoading(false);
        }
    };

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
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
            router.push(returnTo);
        } catch (err: any) {
            setError(err.message || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className={styles.loginSection}>
            <div className={styles.loginCard}>
                <div className={styles.header}>
                    <h1>Welcome Back</h1>
                    <p>Enter your details to manage your listings and profile.</p>
                </div>

                <div className={styles.modeToggle}>
                    <button
                        className={`${styles.toggleBtn} ${mode === "email" ? styles.active : ""}`}
                        onClick={() => { setMode("email"); setError(null); }}
                    >
                        Email Login
                    </button>
                    <button
                        className={`${styles.toggleBtn} ${mode === "phone" ? styles.active : ""}`}
                        onClick={() => { setMode("phone"); setError(null); }}
                    >
                        Phone Login
                    </button>
                </div>

                {error && <div className={styles.errorMessage}>{error}</div>}

                {mode === "email" ? (
                    <form className={styles.form} onSubmit={handleEmailLogin}>
                        <div className={styles.inputGroup}>
                            <label className={styles.label}>Email Address</label>
                            <input
                                type="email"
                                className={styles.input}
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className={styles.inputGroup}>
                            <div className={styles.labelRow}>
                                <label className={styles.label}>Password</label>
                                <Link href="/forgot-password" className={styles.forgotLink}>
                                    Forgot password?
                                </Link>
                            </div>
                            <div className={styles.inputWrapper}>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className={styles.input}
                                    placeholder="Enter your password"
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

                        <button type="submit" className={styles.loginButton} disabled={loading}>
                            {loading ? "Logging in..." : "Login to Account"}
                        </button>
                    </form>
                ) : (
                    <form className={styles.form} onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}>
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
                        )}

                        <button type="submit" className={styles.loginButton} disabled={loading}>
                            {loading ? "Please wait..." : (otpSent ? "Verify OTP" : "Send OTP")}
                        </button>

                        {otpSent && (
                            <button
                                type="button"
                                className={styles.resendBtn}
                                onClick={() => setOtpSent(false)}
                            >
                                Change Phone Number
                            </button>
                        )}
                    </form>
                )}

                <div className={styles.footer}>
                    New to the community? <Link href="/signup" className={styles.signupLink}>Create an Account</Link>
                </div>
            </div>
        </section>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <LoginContent />
        </Suspense>
    );
}
