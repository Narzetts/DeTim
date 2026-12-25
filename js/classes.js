(function () {
    "use strict";

    function normalizeName(value) {
        if (typeof value !== "string") return "";
        return value.replace(/\s+/g, " ").trim();
    }

    function createId() {
        if (window.crypto && typeof window.crypto.randomUUID === "function") {
            return `class-${window.crypto.randomUUID()}`;
        }

        return `class-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    }

    function parseDate(value) {
        const date = value instanceof Date ? value : new Date(value);
        return Number.isNaN(date.getTime()) ? new Date() : date;
    }

    function cloneRoster(members) {
        const tools = window.DeTim.members;
        return members.map((member) => tools.copyMember(member));
    }

    function createEntry(name, members, date) {
        const created = parseDate(date);
        const iso = created.toISOString();

        return {
            id: createId(),
            name: normalizeName(name),
            createdAt: iso,
            updatedAt: iso,
            members: cloneRoster(members)
        };
    }

    function save(savedClasses, name, members, existingId) {
        const list = Array.isArray(savedClasses) ? savedClasses : [];
        const cleanName = normalizeName(name);

        if (!cleanName) {
            return {
                ok: false,
                savedClasses: list,
                savedClass: null,
                message: "Nama daftar kelas tidak boleh kosong."
            };
        }

        if (!Array.isArray(members) || members.length === 0) {
            return {
                ok: false,
                savedClasses: list,
                savedClass: null,
                message: "Daftar anggota masih kosong. Tambahkan minimal satu nama sebelum menyimpan."
            };
        }

        const key = cleanName.toLowerCase();
        const duplicate = list.find((entry) => (
            entry
            && entry.id !== existingId
            && normalizeName(entry.name).toLowerCase() === key
        ));

        if (duplicate) {
            return {
                ok: false,
                savedClasses: list,
                savedClass: null,
                message: `Nama daftar kelas "${cleanName}" sudah ada. Gunakan nama lain.`
            };
        }

        if (existingId) {
            const index = list.findIndex((entry) => entry && entry.id === existingId);
            if (index >= 0) {
                const next = [...list];
                const updated = {
                    ...list[index],
                    name: cleanName,
                    updatedAt: new Date().toISOString(),
                    members: cloneRoster(members)
                };
                next[index] = updated;
                return { ok: true, savedClasses: next, savedClass: updated, message: "" };
            }
        }

        const entry = createEntry(cleanName, members);
        return {
            ok: true,
            savedClasses: [entry, ...list],
            savedClass: entry,
            message: ""
        };
    }

    function remove(savedClasses, id) {
        return (Array.isArray(savedClasses) ? savedClasses : [])
            .filter((entry) => entry && entry.id !== id);
    }

    function find(savedClasses, id) {
        if (!Array.isArray(savedClasses)) return null;
        return savedClasses.find((entry) => entry && entry.id === id) || null;
    }

    const app = window.DeTim = window.DeTim || {};

    app.classes = {
        normalizeName,
        createId,
        save,
        remove,
        find
    };
})();
