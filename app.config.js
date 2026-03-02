import 'dotenv/config';

export default {
    expo: {
        // Dinâmico por cliente
        name: process.env.APP_NAME || "barber",
        slug: process.env.APP_SLUG || "barber",
        version: "1.0.0",
        orientation: "portrait",
        icon: process.env.APP_ICON || "./assets/images/icon.png",
        scheme: process.env.APP_SCHEME || "barber",

        userInterfaceStyle: "automatic",
        newArchEnabled: true,

        ios: {
            supportsTablet: true,
            bundleIdentifier: process.env.BUNDLE_ID || "com.engcaiomoizes.barber"
        },

        android: {
            package: process.env.BUNDLE_ID || "com.engcaiomoizes.barber",
            adaptiveIcon: {
                backgroundColor: process.env.ADAPTIVE_ICON_BG || "#E6F4FE",
                foregroundImage: process.env.ADAPTIVE_ICON_FG || "./assets/images/android-icon-foreground.png",
                backgroundImage: "./assets/images/android-icon-background.png",
                monochromeImage: "./assets/images/android-icon-monochrome.png"
            },
            edgeToEdgeEnabled: true,
            predictiveBackGestureEnabled: false
        },

        web: {
            output: "static",
            favicon: "./assets/images/favicon.png"
        },

        plugins: [
            "expo-router",
            [
                "expo-splash-screen",
                {
                    "image": "./assets/images/splash-icon.png",
                    "imageWidth": 200,
                    "resizeMode": "contain",
                    "backgroundColor": "#ffffff",
                    "dark": {
                        "backgroundColor": "#000000"
                    }
                }
            ]
        ],

        experiments: {
            typedRoutes: true,
            reactCompiler: true
        },

        // Dados para usar dentro do código
        extra: {
            router: {},
            eas: {
                projectId: "caff7065-c3e6-413c-b0b7-e63b35afaee3"
            },
            // Variáveis específicas da barbearia atual
            firebaseApiKey: process.env.FIREBASE_API_KEY,
            firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
            barbershopId: process.env.BARBERSHOP_ID,
            primaryColor: process.env.PRIMARY_COLOR || "#d97706"
        },

        owner: "engcaiomoizes"
    }
};