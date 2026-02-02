"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function SignupPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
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
            alert("Check your email for confirmation link!");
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

                {error && <div className={styles.errorMessage}>{error}</div>}

                <form className={styles.form} onSubmit={handleSubmit}>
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

                    <div className={styles.checkboxContainer}>
                        <div className={styles.checkboxRow}>
                            <input type="checkbox" id="terms" className={styles.checkbox} required />
                            <label htmlFor="terms" className={styles.checkboxLabel}>
                                I accept the <span className={styles.link}>Terms and Conditions</span> and represent that I am of legal age.
                            </label>
                        </div>
                        <div className={styles.checkboxRow}>
                            <input type="checkbox" id="privacy" className={styles.checkbox} required />
                            <label htmlFor="privacy" className={styles.checkboxLabel}>
                                I have read and agree to the <span className={styles.link}>Privacy Policy</span> regarding my data.
                            </label>
                        </div>
                    </div>

                    <button type="submit" className={styles.signupButton} disabled={loading}>
                        {loading ? "Creating Account..." : "Sign Up →"}
                    </button>
                </form>

                <div className={styles.footer}>
                    Already have an account? <Link href="/login" className={styles.loginLink}>Login here</Link>
                </div>
            </div>
        </section>
    );
}
