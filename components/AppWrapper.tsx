"use client";

import { useState, useEffect, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import SplashScreen from "./SplashScreen";
import { useAuth } from "@/lib/AuthContext";
import { usePathname, useRouter } from "next/navigation";

export default function AppWrapper({ children }: { children: React.ReactNode }) {
    const [showSplash, setShowSplash] = useState(true);
    const [mounted, setMounted] = useState(false);
    const { isAuthenticated, loading } = useAuth();
    const pathname = usePathname();
    const router = useRouter();
    const hasRedirected = useRef(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Redirect to signup if not authenticated (after splash and loading are done)
    useEffect(() => {
        const isAuthPage = pathname === "/signup" || pathname === "/login";
        if (!showSplash && mounted && !loading && !isAuthenticated && !isAuthPage && !hasRedirected.current) {
            hasRedirected.current = true;
            router.replace("/signup");
        }
        // Reset redirect flag if user becomes authenticated
        if (isAuthenticated) {
            hasRedirected.current = false;
        }
    }, [showSplash, mounted, loading, isAuthenticated, pathname, router]);

    const handleStart = () => {
        setShowSplash(false);
    };

    const isAuthPage = pathname === "/signup" || pathname === "/login";

    // Show splash first
    if (showSplash) {
        return (
            <AnimatePresence mode="wait">
                <SplashScreen key="splash" onStart={handleStart} />
            </AnimatePresence>
        );
    }

    // Show loading while checking auth or before mount
    if (loading || !mounted) {
        return (
            <div className="min-h-screen bg-[#F8FAF9] flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-4 border-[#14532D] border-t-transparent rounded-full" />
            </div>
        );
    }

    // If on auth page, show the page
    if (isAuthPage) {
        return <>{children}</>;
    }

    // If not authenticated, show spinner while redirect happens
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-[#F8FAF9] flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-4 border-[#14532D] border-t-transparent rounded-full" />
            </div>
        );
    }

    // Authenticated — show normal app
    return <>{children}</>;
}

