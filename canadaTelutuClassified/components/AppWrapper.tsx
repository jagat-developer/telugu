"use client";

import React from 'react';
import { useAppContext } from "@/context/AppContext";
import Dialog from "@/components/Dialog";

export default function AppWrapper({ children }: { children: React.ReactNode }) {
    const { dialog } = useAppContext();
    return (
        <>
            {children}
            <Dialog {...dialog} onConfirm={dialog.onConfirm} onCancel={dialog.onCancel} />
        </>
    );
}
