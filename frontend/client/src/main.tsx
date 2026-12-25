/*
 * Copyright 2026 Muhammad Salman Khan
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import "./index.css";

declare global {
  interface Window {
    firebase?: any;
  }
}

const loadScript = (src: string) =>
  new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });

async function bootstrap() {
  // Try to load Firebase, but don't block the app if it fails
  try {
    if (!window.firebase) {
      await Promise.all([
        loadScript("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"),
        loadScript("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js"),
      ]);
    }
  } catch (err) {
    console.warn("Firebase SDK failed to load — running without auth", err);
  }

  // Only initialize Firebase if we have a valid API key
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  if (window.firebase && apiKey && apiKey !== "undefined" && apiKey.length > 5) {
    const firebaseConfig = {
      apiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    };

    try {
      if (!window.firebase.apps || window.firebase.apps.length === 0) {
        window.firebase.initializeApp(firebaseConfig);
        const auth = window.firebase.auth();
        auth
          .setPersistence(window.firebase.auth.Auth.Persistence.LOCAL)
          .catch((error: unknown) => console.warn("Could not enable auth persistence:", error));
      }
    } catch (err) {
      console.warn("Firebase initialization failed — running without auth", err);
      // Clear firebase so AuthContext knows it's not available
      delete window.firebase;
    }
  } else {
    // No valid config — clear firebase reference
    console.info("No Firebase config found — running in local/demo mode");
    if (window.firebase) {
      delete window.firebase;
    }
  }

  // Always render the app regardless of Firebase status
  const rootEl = document.getElementById("root");
  if (!rootEl) return;

  createRoot(rootEl).render(
    <React.StrictMode>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </React.StrictMode>
  );
}

bootstrap();
