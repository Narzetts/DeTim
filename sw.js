"use strict";

const CACHE_NAME = "detim-offline-v5";
const APP_SHELL = [
    "./index.html",
    "./css/fonts.css",
    "./css/style.css",
    "./css/components.css",
    "./css/responsive.css",
    "./js/storage.js",
    "./js/grouping.js",
    "./js/members.js",
    "./js/history.js",
    "./js/classes.js",
    "./js/export.js",
    "./js/app.js",
    "./manifest.webmanifest",
    "./assets/icons/favicon.svg",
    "./assets/icons/favicon-32.png",
    "./assets/icons/apple-touch-icon.png",
    "./assets/icons/icon-192.png",
    "./assets/icons/icon-512.png",
    "./assets/icons/icon-maskable-192.png",
    "./assets/icons/icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME && key.startsWith("detim-offline-"))
                    .map((key) => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

function putInCache(request, response) {
    if (!response || !response.ok || response.type !== "basic") return response;
    const copy = response.clone();
    caches.open(CACHE_NAME)
        .then((cache) => cache.put(request, copy))
        .catch(() => {});
    return response;
}

async function handleNavigation(request) {
    try {
        const response = await fetch(request);
        return putInCache(request, response);
    } catch (error) {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        const shell = await caches.match("./index.html");
        if (shell) return shell;
        throw error;
    }
}

async function handleAsset(request) {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) {
        fetch(request)
            .then((response) => putInCache(request, response))
            .catch(() => {});
        return cached;
    }

    const response = await fetch(request);
    return putInCache(request, response);
}

self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET") return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    if (request.mode === "navigate") {
        event.respondWith(handleNavigation(request));
        return;
    }

    event.respondWith(handleAsset(request));
});
