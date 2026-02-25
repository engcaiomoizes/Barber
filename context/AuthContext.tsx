import { auth } from "@/lib/firebase";
import * as SecureStore from "expo-secure-store";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import React, { createContext, useContext, useEffect, useState } from "react";

type AuthContextType = {
    user: User | null;
    isAdmin: boolean;
    loading: boolean;
    signInAdmin: () => Promise<void>;
    signOutAll: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAdmin = async () => {
            const session = await SecureStore.getItemAsync("admin_session");
            setIsAdmin(session === "authenticated");
        };

        const unsubscribe = onAuthStateChanged(auth, (u) => {
            setUser(u);
            if (!u) checkAdmin().finally(() => setLoading(false));
            else {
                setIsAdmin(false);
                setLoading(false);
            }
        });

        return unsubscribe;
    }, []);

    const signInAdmin = async () => {
        await SecureStore.setItemAsync("admin_session", "authenticated");
        setIsAdmin(true);
    };

    const signOutAll = async () => {
        await SecureStore.deleteItemAsync("admin_session");
        await signOut(auth);
        setIsAdmin(false);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, isAdmin, loading, signInAdmin, signOutAll }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth deve ser usado dentro de um AuthProvider");
    }
    return context as AuthContextType;
};