(function () {
    "use strict";

    const GENDERS = ["male", "female", ""];

    function normalizeName(value) {
        if (typeof value === "string") {
            return value.replace(/\s+/g, " ").trim();
        }

        if (value && typeof value === "object" && typeof value.name === "string") {
            return value.name.replace(/\s+/g, " ").trim();
        }

        return "";
    }

    function normalizeGender(value) {
        return value === "male" || value === "female" ? value : "";
    }

    function memberName(member) {
        return normalizeName(member);
    }

    function memberGender(member) {
        return member && typeof member === "object" ? normalizeGender(member.gender) : "";
    }

    function isAbsent(member) {
        return Boolean(member && typeof member === "object" && member.absent === true);
    }

    function attendingMembers(members) {
        if (!Array.isArray(members)) return [];
        return members.filter((member) => !isAbsent(member));
    }

    function attendingCount(members) {
        return attendingMembers(members).length;
    }

    function absentCount(members) {
        if (!Array.isArray(members)) return 0;
        return members.length - attendingCount(members);
    }

    function copyMember(member) {
        const copy = {
            name: memberName(member),
            gender: memberGender(member)
        };
        if (isAbsent(member)) copy.absent = true;
        return copy;
    }

    function setAbsent(members, index, absent) {
        if (!Array.isArray(members) || !Number.isInteger(index) || index < 0 || index >= members.length) {
            return members;
        }

        return members.map((member, memberIndex) => {
            if (memberIndex !== index) return member;
            const copy = copyMember(member);
            if (absent) copy.absent = true;
            else delete copy.absent;
            return copy;
        });
    }

    function genderLabel(value) {
        const gender = normalizeGender(value);
        if (gender === "male") return "Laki-laki";
        if (gender === "female") return "Perempuan";
        return "Belum diisi";
    }

    function nameKey(member) {
        return memberName(member).toLowerCase();
    }

    function analyze(text, existingMembers) {
        const existing = Array.isArray(existingMembers) ? existingMembers : [];
        const existingKeys = new Set(existing.map(nameKey));
        const seen = new Set(existingKeys);
        const newNames = [];
        const duplicates = [];
        let detected = 0;

        String(text == null ? "" : text).split(/\r?\n/).forEach((line) => {
            const name = normalizeName(line);
            if (!name) return;

            detected += 1;
            const key = nameKey(name);

            if (seen.has(key)) {
                duplicates.push({
                    name,
                    reason: existingKeys.has(key) ? "existing" : "input"
                });
                return;
            }

            seen.add(key);
            newNames.push(name);
        });

        return { detected, newNames, duplicates };
    }

    function addMembers(existingMembers, text, gender) {
        const existing = Array.isArray(existingMembers) ? existingMembers : [];
        const analysis = analyze(text, existing);
        const value = normalizeGender(gender);

        return {
            ...analysis,
            members: [
                ...existing,
                ...analysis.newNames.map((name) => ({ name, gender: value }))
            ]
        };
    }

    function renameMember(members, index, nextName, nextGender) {
        if (!Array.isArray(members) || index < 0 || index >= members.length) {
            return { ok: false, members, message: "Anggota tidak ditemukan." };
        }

        const name = normalizeName(nextName);
        if (!name) {
            return { ok: false, members, message: "Nama anggota tidak boleh kosong." };
        }

        const key = nameKey(name);
        const duplicate = members.some((member, memberIndex) => (
            memberIndex !== index && nameKey(member) === key
        ));

        if (duplicate) {
            return { ok: false, members, message: "Nama tersebut sudah ada di daftar." };
        }

        const gender = nextGender === undefined
            ? memberGender(members[index])
            : normalizeGender(nextGender);

        const next = [...members];
        const nextMember = { name, gender };
        if (isAbsent(members[index])) nextMember.absent = true;
        next[index] = nextMember;
        return { ok: true, members: next, message: "" };
    }

    function removeMember(members, index) {
        if (!Array.isArray(members) || index < 0 || index >= members.length) return members;
        return members.filter((member, memberIndex) => memberIndex !== index);
    }

    const app = window.DeTim = window.DeTim || {};

    app.members = {
        GENDERS,
        normalizeName,
        normalizeGender,
        memberName,
        memberGender,
        isAbsent,
        attendingMembers,
        attendingCount,
        absentCount,
        copyMember,
        setAbsent,
        genderLabel,
        nameKey,
        analyze,
        addMembers,
        renameMember,
        removeMember
    };
})();
