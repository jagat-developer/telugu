"use client";

import React from 'react';
import { useAppContext } from "@/context/AppContext";
import Dialog from "@/components/Dialog";
import Toast from "@/components/Toast";

import { usePathname } from 'next/navigation';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AppWrapper({ children }: { children: React.ReactNode }) {
    const { dialog, toast, closeToast } = useAppContext();
    const pathname = usePathname();

    const hideNavFooter = ['/login', '/signup'].includes(pathname);

    return (
        <>
            {!hideNavFooter && <Navbar />}
            {children}
            {!hideNavFooter && <Footer />}
            <Dialog {...dialog} onConfirm={dialog.onConfirm} onCancel={dialog.onCancel} />
            <Toast {...toast} onClose={closeToast} />
        </>
    );
}
