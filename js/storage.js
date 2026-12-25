(function () {
    "use strict";

    const KEY = "detim_app_data";
    const VERSION = 2;
    const SUPPORTED_VERSIONS = [1, 2];
    const MAX_HISTORY = 20;
    const THEMES = ["light", "dark"];
    const GROUP_MODES = ["count", "perGroup"];
    const DEFAULT_MAX_PER_GROUP = 5;

    let availability = null;

    function nowIso() {
        return new Date().toISOString();
    }

    function isPlainObject(value) {
        return value !== null && typeof value === "object" && !Array.isArray(value);
    }

    function normalizeName(value) {
        if (typeof value !== "string") return "";
        return value.replace(/\s+/g, " ").trim();
    }

    function normalizeGender(value) {
        return value === "male" || value === "female" ? value : "";
    }

    function normalizeTopicList(value) {
        const source = Array.isArray(value)
            ? value
            : typeof value === "string"
                ? value.split(/\r?\n/)
                : [];

        return source
            .map((entry) => (typeof entry === "string" ? entry.replace(/\s+/g, " ").trim() : ""))
            .filter(Boolean);
    }

    function normalizeGroupMode(value) {
        return GROUP_MODES.includes(value) ? value : "count";
    }

    function normalizeMaxPerGroup(value) {
        return Number.isInteger(value) && Number.isSafeInteger(value) && value >= 1
            ? value
            : DEFAULT_MAX_PER_GROUP;
    }

    function defaultOptions() {
        return {
            avoidRepeatedPairs: false,
            leaders: false,
            topics: false,
            rules: { together: [], separate: [] }
        };
    }

    function normalizeOptions(value, members) {
        const raw = isPlainObject(value) ? value : {};
        const roster = new Map();
        (Array.isArray(members) ? members : []).forEach((member) => {
            const name = normalizeName(typeof member === "string" ? member : member && member.name);
            if (!name) return;
            const key = name.toLowerCase();
            if (!roster.has(key)) roster.set(key, name);
        });

        const collect = (list) => {
            const pairs = [];
            const seen = new Set();
            if (!Array.isArray(list)) return pairs;

            list.forEach((entry) => {
                if (!Array.isArray(entry) || entry.length !== 2) return;
                const a = normalizeName(entry[0]);
                const b = normalizeName(entry[1]);
                const keyA = a.toLowerCase();
                const keyB = b.toLowerCase();
                if (!keyA || !keyB || keyA === keyB) return;
                if (!roster.has(keyA) || !roster.has(keyB)) return;

                const ordered = keyA <= keyB;
                const pair = ordered ? `${keyA}\u0000${keyB}` : `${keyB}\u0000${keyA}`;
                if (seen.has(pair)) return;
                seen.add(pair);
                pairs.push({
                    pairKey: pair,
                    value: ordered
                        ? [roster.get(keyA), roster.get(keyB)]
                        : [roster.get(keyB), roster.get(keyA)]
                });
            });

            return pairs;
        };

        const together = collect(raw.rules && raw.rules.together);
        const separate = collect(raw.rules && raw.rules.separate);
        const togetherKeys = new Set(together.map((entry) => entry.pairKey));
        const separateKeys = new Set(separate.map((entry) => entry.pairKey));

        const result = {
            avoidRepeatedPairs: raw.avoidRepeatedPairs === true,
            leaders: raw.leaders === true,
            topics: raw.topics === true
        };
        const customTopics = normalizeTopicList(raw.customTopics);
        if (customTopics.length > 0) result.customTopics = customTopics;
        result.rules = {
            together: together
                .filter((entry) => !separateKeys.has(entry.pairKey))
                .map((entry) => entry.value),
            separate: separate
                .filter((entry) => !togetherKeys.has(entry.pairKey))
                .map((entry) => entry.value)
        };
        return result;
    }

    function normalizeMembers(value, options) {
        if (!Array.isArray(value)) return [];

        const keepAbsent = !options || options.keepAbsent !== false;
        const seen = new Set();
        const members = [];

        value.forEach((entry) => {
            const name = normalizeName(
                typeof entry === "string" ? entry : entry && entry.name
            );
            if (!name) return;

            const key = name.toLowerCase();
            if (seen.has(key)) return;

            seen.add(key);
            const absent = entry && typeof entry === "object" && entry.absent === true;
            if (!keepAbsent && absent) return;

            const member = {
                name,
                gender: entry && typeof entry === "object" ? normalizeGender(entry.gender) : ""
            };
            if (keepAbsent && absent) member.absent = true;
            members.push(member);
        });

        return members;
    }

    function normalizeGroups(value) {
        if (!Array.isArray(value)) return [];

        return value.reduce((groups, entry, index) => {
            if (!isPlainObject(entry)) return groups;

            const members = normalizeMembers(entry.members, { keepAbsent: false });
            if (members.length === 0) return groups;

            const name = normalizeName(entry.name) || `Kelompok ${index + 1}`;
            const id = typeof entry.id === "string" && entry.id.trim()
                ? entry.id.trim()
                : `group-${index + 1}`;
            const leaderName = normalizeName(entry.leader);
            const leader = leaderName
                ? members.find((member) => member.name.toLowerCase() === leaderName.toLowerCase())
                : null;
            const topic = normalizeName(entry.topic);

            const group = { id, name, members };
            if (leader) group.leader = leader.name;
            if (topic) group.topic = topic;
            groups.push(group);
            return groups;
        }, []);
    }

    function safeDate(value, fallback) {
        if (typeof value !== "string") return fallback;
        const time = Date.parse(value);
        return Number.isNaN(time) ? fallback : new Date(time).toISOString();
    }

    function normalizeSession(value) {
        if (!isPlainObject(value)) return null;

        const members = normalizeMembers(value.members);
        const groups = normalizeGroups(value.groups);
        if (members.length === 0 || groups.length === 0) return null;

        const createdAt = safeDate(value.createdAt, nowIso());
        const groupCount = Number.isInteger(value.groupCount)
            ? Math.min(Math.max(value.groupCount, 1), members.length)
            : groups.length;

        const id = typeof value.id === "string" && value.id.trim()
            ? value.id.trim()
            : `session-${createdAt}`;

        return {
            id,
            name: normalizeName(value.name) || `Sesi ${createdAt.slice(0, 10)}`,
            createdAt,
            updatedAt: safeDate(value.updatedAt, createdAt),
            members,
            groupCount,
            groupMode: normalizeGroupMode(value.groupMode),
            maxPerGroup: normalizeMaxPerGroup(value.maxPerGroup),
            groups,
            options: normalizeOptions(value.options, members)
        };
    }

    function normalizeSavedClasses(value) {
        if (!Array.isArray(value)) return [];

        const ids = new Set();
        const savedClasses = [];

        value.forEach((entry, index) => {
            if (!isPlainObject(entry)) return;

            const name = normalizeName(entry.name);
            const members = normalizeMembers(entry.members);
            if (!name || members.length === 0) return;

            let id = typeof entry.id === "string" && entry.id.trim()
                ? entry.id.trim()
                : `class-${index + 1}`;
            if (ids.has(id)) id = `${id}-${index + 1}`;
            ids.add(id);

            const createdAt = safeDate(entry.createdAt, nowIso());
            savedClasses.push({
                id,
                name,
                createdAt,
                updatedAt: safeDate(entry.updatedAt, createdAt),
                members
            });
        });

        return savedClasses;
    }

    function normalizeHistory(value, activeSessionId) {
        if (!Array.isArray(value)) {
            return { history: [], activeSessionId: null };
        }

        const ids = new Set();
        const history = [];

        value.forEach((entry, index) => {
            const session = normalizeSession(entry);
            if (!session) return;

            if (ids.has(session.id)) {
                session.id = `${session.id}-${index + 1}`;
            }
            ids.add(session.id);
            history.push(session);
        });

        const trimmed = history.slice(0, MAX_HISTORY);
        const validActiveId = typeof activeSessionId === "string"
            && trimmed.some((session) => session.id === activeSessionId)
            ? activeSessionId
            : null;

        return { history: trimmed, activeSessionId: validActiveId };
    }

    function defaultData() {
        return {
            version: VERSION,
            members: [],
            groupCount: 2,
            groupMode: "count",
            maxPerGroup: DEFAULT_MAX_PER_GROUP,
            groups: [],
            history: [],
            activeSessionId: null,
            savedClasses: [],
            options: defaultOptions(),
            settings: { theme: "light" },
            updatedAt: nowIso()
        };
    }

    function validate(raw) {
        if (!isPlainObject(raw) || !SUPPORTED_VERSIONS.includes(raw.version)) return null;

        const data = defaultData();
        data.members = normalizeMembers(raw.members);
        data.groups = normalizeGroups(raw.groups);
        data.groupMode = normalizeGroupMode(raw.groupMode);
        data.maxPerGroup = normalizeMaxPerGroup(raw.maxPerGroup);

        const storedCount = Number.isInteger(raw.groupCount) ? raw.groupCount : 2;
        const presentCount = data.members.filter((member) => member.absent !== true).length;
        if (data.members.length === 0) {
            data.groupCount = 2;
        } else if (data.groupMode === "perGroup" && presentCount > 0) {
            data.groupCount = Math.ceil(presentCount / data.maxPerGroup);
        } else {
            data.groupCount = Math.min(Math.max(storedCount, 1), data.members.length);
        }

        data.savedClasses = normalizeSavedClasses(raw.savedClasses);

        const normalizedHistory = normalizeHistory(raw.history, raw.activeSessionId);
        data.history = normalizedHistory.history;
        data.activeSessionId = normalizedHistory.activeSessionId;
        data.options = normalizeOptions(raw.options, data.members);

        const theme = isPlainObject(raw.settings) ? raw.settings.theme : null;
        data.settings.theme = THEMES.includes(theme) ? theme : "light";
        data.updatedAt = safeDate(raw.updatedAt, nowIso());

        return data;
    }

    function isAvailable() {
        if (availability !== null) return availability;

        try {
            const probe = "__detim_probe__";
            window.localStorage.setItem(probe, "1");
            window.localStorage.removeItem(probe);
            availability = true;
        } catch (error) {
            availability = false;
        }

        return availability;
    }

    function read() {
        if (!isAvailable()) {
            return {
                data: defaultData(),
                status: "unavailable",
                error: null
            };
        }

        let raw;
        try {
            raw = window.localStorage.getItem(KEY);
        } catch (error) {
            availability = false;
            return { data: defaultData(), status: "unavailable", error: null };
        }

        if (!raw) {
            return { data: defaultData(), status: "empty", error: null };
        }

        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch (error) {
            return {
                data: defaultData(),
                status: "invalid",
                error: "JSON tidak valid"
            };
        }

        const data = validate(parsed);
        if (!data) {
            return {
                data: defaultData(),
                status: "invalid",
                error: "Struktur data tidak dikenali"
            };
        }

        return { data, status: "ok", error: null };
    }

    function write(data) {
        if (!isAvailable()) {
            return { ok: false, code: "unavailable" };
        }

        const validated = validate(data);
        if (!validated) {
            return { ok: false, code: "invalid" };
        }

        validated.updatedAt = nowIso();

        try {
            window.localStorage.setItem(KEY, JSON.stringify(validated));
            return { ok: true, data: validated };
        } catch (error) {
            if (error && (error.name === "QuotaExceededError" || error.code === 22)) {
                return { ok: false, code: "quota" };
            }

            if (error && error.name === "SecurityError") {
                availability = false;
                return { ok: false, code: "unavailable" };
            }

            return { ok: false, code: "write" };
        }
    }

    function update(mutator) {
        const result = read();
        if (result.status === "unavailable" || result.status === "invalid") {
            return { ok: false, code: result.status };
        }

        let next;
        try {
            next = mutator(result.data);
        } catch (error) {
            return { ok: false, code: "write" };
        }

        return write(next);
    }

    function remove() {
        if (!isAvailable()) {
            return { ok: false, code: "unavailable" };
        }

        try {
            window.localStorage.removeItem(KEY);
            return { ok: true };
        } catch (error) {
            return { ok: false, code: "write" };
        }
    }

    function getStoredTheme() {
        try {
            const raw = window.localStorage.getItem(KEY);
            if (!raw) return "light";

            const parsed = JSON.parse(raw);
            const theme = parsed && parsed.settings ? parsed.settings.theme : null;
            return THEMES.includes(theme) ? theme : "light";
        } catch (error) {
            return "light";
        }
    }

    function serialize(data) {
        const validated = validate(data);
        if (!validated) return null;
        return `${JSON.stringify(validated, null, 2)}\n`;
    }

    function parseImport(text) {
        if (typeof text !== "string") {
            return { ok: false, error: "Isi file JSON tidak valid." };
        }

        const source = text.replace(/^\uFEFF/, "").trim();
        if (!source) {
            return { ok: false, error: "File JSON kosong." };
        }

        let parsed;
        try {
            parsed = JSON.parse(source);
        } catch (error) {
            return { ok: false, error: "File bukan JSON yang valid. Periksa kembali isi file." };
        }

        if (!isPlainObject(parsed)) {
            return { ok: false, error: "Struktur data DeTim harus berupa objek JSON." };
        }

        if (!SUPPORTED_VERSIONS.includes(parsed.version)) {
            return { ok: false, error: "Versi data tidak didukung. Gunakan file ekspor DeTim versi 1 atau 2." };
        }

        if (!Array.isArray(parsed.members)) {
            return { ok: false, error: "Struktur data tidak lengkap: daftar anggota (members) harus berupa array." };
        }

        if (parsed.groups !== undefined && !Array.isArray(parsed.groups)) {
            return { ok: false, error: "Struktur data tidak valid: data kelompok harus berupa array." };
        }

        if (parsed.history !== undefined && !Array.isArray(parsed.history)) {
            return { ok: false, error: "Struktur data tidak valid: riwayat harus berupa array." };
        }

        if (parsed.savedClasses !== undefined && !Array.isArray(parsed.savedClasses)) {
            return { ok: false, error: "Struktur data tidak valid: daftar kelas tersimpan harus berupa array." };
        }

        if (parsed.options !== undefined && !isPlainObject(parsed.options)) {
            return { ok: false, error: "Struktur data tidak valid: opsi lanjutan harus berupa objek." };
        }

        if (parsed.settings !== undefined && !isPlainObject(parsed.settings)) {
            return { ok: false, error: "Struktur data tidak valid: pengaturan harus berupa objek." };
        }

        const data = validate(parsed);
        if (!data) {
            return { ok: false, error: "Struktur data DeTim tidak valid." };
        }

        if (parsed.members.length > 0 && data.members.length === 0) {
            return { ok: false, error: "Daftar anggota pada file JSON tidak berisi data yang valid." };
        }

        if (Array.isArray(parsed.groups) && parsed.groups.length > 0 && data.groups.length === 0) {
            return { ok: false, error: "Data kelompok pada file JSON tidak valid." };
        }

        if (Array.isArray(parsed.history) && parsed.history.length > 0 && data.history.length === 0) {
            return { ok: false, error: "Riwayat pada file JSON tidak valid." };
        }

        if (Array.isArray(parsed.savedClasses) && parsed.savedClasses.length > 0 && data.savedClasses.length === 0) {
            return { ok: false, error: "Daftar kelas tersimpan pada file JSON tidak valid." };
        }

        return { ok: true, data };
    }

    const app = window.DeTim = window.DeTim || {};

    app.storage = {
        KEY,
        VERSION,
        MAX_HISTORY,
        DEFAULT_MAX_PER_GROUP,
        normalizeSavedClasses,
        isAvailable,
        read,
        write,
        update,
        remove,
        validate,
        getStoredTheme,
        serialize,
        parseImport,
        createDefault: defaultData
    };
})();
