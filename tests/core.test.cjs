const assert = require("assert");
const fs = require("fs");
const path = require("path");

const store = new Map();
global.window = {
    crypto: globalThis.crypto,
    localStorage: {
        getItem(key) {
            return store.has(key) ? store.get(key) : null;
        },
        setItem(key, value) {
            store.set(key, String(value));
        },
        removeItem(key) {
            store.delete(key);
        }
    }
};

require("../js/storage.js");
require("../js/grouping.js");
require("../js/members.js");
require("../js/history.js");
require("../js/classes.js");
require("../js/export.js");

const { storage, grouping, members, history, classes, exporter } = window.DeTim;

let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
        fn();
        passed += 1;
        console.log(`PASS ${name}`);
    } catch (error) {
        failed += 1;
        console.log(`FAIL ${name}\n     ${error.message}`);
    }
}

function shuffledKey(list) {
    return list.join("|");
}

console.log("grouping");

test("shuffleArray keeps every item and does not mutate the input", () => {
    const input = ["a", "b", "c", "d", "e"];
    for (let run = 0; run < 200; run += 1) {
        const output = grouping.shuffleArray(input);
        assert.deepStrictEqual(input, ["a", "b", "c", "d", "e"]);
        assert.strictEqual(output.length, input.length);
        assert.deepStrictEqual([...output].sort(), [...input].sort());
    }
});

test("shuffleArray reaches all 24 permutations of four items", () => {
    const seen = new Set();
    for (let run = 0; run < 5000; run += 1) {
        seen.add(shuffledKey(grouping.shuffleArray(["a", "b", "c", "d"])));
    }
    assert.strictEqual(seen.size, 24);
});

test("createGroups covers every member exactly once for many sizes", () => {
    for (let memberCount = 1; memberCount <= 60; memberCount += 1) {
        const roster = Array.from({ length: memberCount }, (_, index) => `Anggota ${index + 1}`);
        for (let groupCount = 1; groupCount <= memberCount; groupCount += 1) {
            const groups = grouping.createGroups(roster, groupCount);
            const flat = groups.flatMap((group) => group.members);

            assert.strictEqual(groups.length, groupCount);
            assert.strictEqual(flat.length, memberCount);
            assert.strictEqual(new Set(flat).size, memberCount);
            assert.deepStrictEqual([...flat].sort(), [...roster].sort());

            const sizes = groups.map((group) => group.members.length);
            assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
            groups.forEach((group, index) => {
                assert.strictEqual(group.id, `group-${index + 1}`);
                assert.strictEqual(group.name, `Kelompok ${index + 1}`);
            });
        }
    }
});

test("createGroups balances genders across groups while keeping sizes balanced", () => {
    const roster = [
        ...Array.from({ length: 6 }, (_, index) => ({ name: `Laki ${index}`, gender: "male" })),
        ...Array.from({ length: 3 }, (_, index) => ({ name: `Perempuan ${index}`, gender: "female" })),
        ...Array.from({ length: 2 }, (_, index) => ({ name: `Belum ${index}`, gender: "" }))
    ];

    for (let run = 0; run < 80; run += 1) {
        const groups = grouping.createGroups(roster, 3);
        const sizes = groups.map((group) => group.members.length).sort();
        assert.deepStrictEqual(sizes, [3, 4, 4]);

        const maleCounts = groups.map((group) => (
            group.members.filter((member) => member.gender === "male").length
        ));
        const femaleCounts = groups.map((group) => (
            group.members.filter((member) => member.gender === "female").length
        ));

        assert.ok(Math.max(...maleCounts) - Math.min(...maleCounts) <= 1);
        assert.ok(Math.max(...femaleCounts) - Math.min(...femaleCounts) <= 1);

        const flat = groups.flatMap((group) => group.members.map((member) => member.name));
        assert.deepStrictEqual([...flat].sort(), roster.map((member) => member.name).sort());
    }
});

test("createGroups rejects invalid rosters and counts", () => {
    assert.throws(() => grouping.createGroups([], 1), /kosong/);
    assert.throws(() => grouping.createGroups(["A"], 0), /tidak valid/);
    assert.throws(() => grouping.createGroups(["A"], 2), /tidak valid/);
    assert.throws(() => grouping.createGroups(["A", "B"], 1.5), /tidak valid/);
    assert.throws(() => grouping.createGroups(["A", "B"], "1"), /tidak valid/);
    assert.throws(() => grouping.createGroups(["A", "a"], 1), /ganda/);
});

test("validateGroupCount covers every rejection case", () => {
    assert.match(grouping.validateGroupCount("1", 0).message, /masih kosong/);
    assert.match(grouping.validateGroupCount("", 4).message, /tidak boleh kosong/);
    assert.match(grouping.validateGroupCount("  ", 4).message, /tidak boleh kosong/);
    assert.match(grouping.validateGroupCount("abc", 4).message, /angka bulat/);
    assert.match(grouping.validateGroupCount("2.5", 4).message, /angka bulat/);
    assert.match(grouping.validateGroupCount("0", 4).message, /minimal 1/);
    assert.match(grouping.validateGroupCount("-2", 4).message, /minimal 1/);
    assert.match(grouping.validateGroupCount("5", 4).message, /melebihi jumlah anggota \(4\)/);
    assert.match(grouping.validateGroupCount("9007199254740993", 4).message, /tidak valid/);

    assert.deepStrictEqual(grouping.validateGroupCount(" 3 ", 4), { ok: true, value: 3, message: "" });
    assert.deepStrictEqual(grouping.validateGroupCount("1", 1), { ok: true, value: 1, message: "" });
    assert.deepStrictEqual(grouping.validateGroupCount("4", 4), { ok: true, value: 4, message: "" });
});

test("describeDistribution reports the single size or the split", () => {
    assert.deepStrictEqual(grouping.describeDistribution(6, 3), { min: 2, max: 2, largeGroups: 0, smallGroups: 3 });
    assert.deepStrictEqual(grouping.describeDistribution(7, 3), { min: 2, max: 3, largeGroups: 1, smallGroups: 2 });
    assert.deepStrictEqual(grouping.describeDistribution(1, 1), { min: 1, max: 1, largeGroups: 0, smallGroups: 1 });
    assert.strictEqual(grouping.describeDistribution(3, 4), null);
    assert.strictEqual(grouping.describeDistribution(0, 1), null);
    assert.strictEqual(grouping.describeDistribution(3, 1.5), null);
});

test("moveMember moves a member to another group without mutating the input", () => {
    const groups = [
        {
            id: "g1",
            name: "Satu",
            members: [{ name: "A", gender: "male" }, { name: "B", gender: "female" }]
        },
        {
            id: "g2",
            name: "Dua",
            members: [{ name: "C", gender: "" }]
        }
    ];

    const result = grouping.moveMember(groups, 0, 0, 1, 0);
    assert.strictEqual(result.ok, true);
    assert.strictEqual(result.changed, true);
    assert.deepStrictEqual(result.position, { groupIndex: 1, memberIndex: 0 });
    assert.deepStrictEqual(result.groups[0].members, [{ name: "B", gender: "female" }]);
    assert.deepStrictEqual(result.groups[1].members, [
        { name: "A", gender: "male" },
        { name: "C", gender: "" }
    ]);
    assert.strictEqual(result.groups[1].id, "g2");
    assert.strictEqual(result.groups[1].name, "Dua");
    assert.deepStrictEqual(groups[0].members.map((member) => member.name), ["A", "B"]);
    assert.deepStrictEqual(groups[1].members.map((member) => member.name), ["C"]);

    const appended = grouping.moveMember(groups, 0, 1, 1, 1);
    assert.deepStrictEqual(appended.groups[1].members.map((member) => member.name), ["C", "B"]);
});

test("moveMember reorders within the same group and ignores no-op drops", () => {
    const groups = [
        { id: "g1", name: "Satu", members: ["A", "B", "C"] }
    ];

    const down = grouping.moveMember(groups, 0, 0, 0, 3);
    assert.strictEqual(down.changed, true);
    assert.deepStrictEqual(down.groups[0].members, ["B", "C", "A"]);
    assert.deepStrictEqual(down.position, { groupIndex: 0, memberIndex: 2 });

    const up = grouping.moveMember(groups, 0, 2, 0, 0);
    assert.deepStrictEqual(up.groups[0].members, ["C", "A", "B"]);

    const middle = grouping.moveMember(groups, 0, 1, 0, 3);
    assert.deepStrictEqual(middle.groups[0].members, ["A", "C", "B"]);
    assert.deepStrictEqual(middle.position, { groupIndex: 0, memberIndex: 2 });

    [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]].forEach(([from, insert]) => {
        const result = grouping.moveMember(groups, 0, from, 0, insert);
        assert.strictEqual(result.ok, true);
        assert.strictEqual(result.changed, false);
        assert.strictEqual(result.groups, groups);
        assert.strictEqual(result.position, null);
    });
});

test("moveMember rejects invalid targets and emptying a group", () => {
    const groups = [
        { id: "g1", name: "Satu", members: ["A"] },
        { id: "g2", name: "Dua", members: ["B", "C"] }
    ];

    const empty = grouping.moveMember(groups, 0, 0, 1, 0);
    assert.strictEqual(empty.ok, false);
    assert.strictEqual(empty.changed, false);
    assert.strictEqual(empty.groups, groups);
    assert.match(empty.message, /minimal satu anggota/);

    assert.match(grouping.moveMember(groups, 5, 0, 1, 0).message, /Kelompok tidak ditemukan/);
    assert.match(grouping.moveMember(groups, 0, 4, 1, 0).message, /Anggota tidak ditemukan/);
    assert.match(grouping.moveMember(groups, 1, 0, 0, 0).groups[0].members.join(","), /B,A/);
    assert.match(grouping.moveMember(groups, 1, 0, 0, 2).message, /Posisi tujuan tidak valid/);
    assert.match(grouping.moveMember(groups, 1, 0, 0, 5).message, /Posisi tujuan tidak valid/);
    assert.match(grouping.moveMember(groups, 1, 0, 0, -1).message, /Posisi tujuan tidak valid/);
    assert.match(grouping.moveMember(null, 0, 0, 0, 0).message, /tidak valid/);
});

console.log("\nmembers");

test("analyze trims, ignores blanks, and detects duplicates", () => {
    const result = members.analyze("  Andi   Saputra \nandi saputra\n\nBudi Santoso\nBUDI SANTOSO\nSiti Rahma ", ["Siti Rahma"]);
    assert.strictEqual(result.detected, 5);
    assert.deepStrictEqual(result.newNames, ["Andi Saputra", "Budi Santoso"]);
    assert.strictEqual(result.duplicates.length, 3);
    assert.deepStrictEqual(result.duplicates.map((entry) => entry.name), ["andi saputra", "BUDI SANTOSO", "Siti Rahma"]);
    assert.deepStrictEqual(result.duplicates.map((entry) => entry.reason), ["input", "input", "existing"]);
});

test("addMembers appends only new names with the batch gender", () => {
    const result = members.addMembers(
        [{ name: "Andi", gender: "male" }],
        "Andi\nBudi\nBudi\nCitra",
        "female"
    );

    assert.deepStrictEqual(result.members, [
        { name: "Andi", gender: "male" },
        { name: "Budi", gender: "female" },
        { name: "Citra", gender: "female" }
    ]);
    assert.strictEqual(result.newNames.length, 2);
    assert.strictEqual(result.duplicates.length, 2);
});

test("renameMember validates index, emptiness, duplicates, and updates gender", () => {
    const roster = [
        { name: "Andi", gender: "male" },
        { name: "Budi", gender: "female" }
    ];

    assert.match(members.renameMember(roster, 4, "Citra").message, /tidak ditemukan/);
    assert.match(members.renameMember(roster, 0, "   ").message, /tidak boleh kosong/);
    assert.match(members.renameMember(roster, 0, " budi ").message, /sudah ada/);

    const result = members.renameMember(roster, 0, "  Andi   Pratama ", "female");
    assert.strictEqual(result.ok, true);
    assert.deepStrictEqual(result.members, [
        { name: "Andi Pratama", gender: "female" },
        { name: "Budi", gender: "female" }
    ]);

    const preserved = members.renameMember(roster, 1, "Budi Santoso");
    assert.strictEqual(preserved.members[1].gender, "female");

    const cleared = members.renameMember(roster, 0, "Andi", "");
    assert.strictEqual(cleared.members[0].gender, "");
});

test("removeMember removes the exact index only", () => {
    assert.deepStrictEqual(members.removeMember(["A", "B", "C"], 1), ["A", "C"]);
    assert.deepStrictEqual(members.removeMember(["A", "B"], 9), ["A", "B"]);

    const roster = [
        { name: "A", gender: "male" },
        { name: "B", gender: "female" }
    ];
    assert.deepStrictEqual(members.removeMember(roster, 0), [roster[1]]);
});

test("absent members stay in the roster but are excluded from attendance", () => {
    const roster = [
        { name: "Andi", gender: "male" },
        { name: "Budi", gender: "female", absent: true },
        "Citra"
    ];

    assert.strictEqual(members.isAbsent(roster[0]), false);
    assert.strictEqual(members.isAbsent(roster[1]), true);
    assert.strictEqual(members.isAbsent(roster[2]), false);
    assert.strictEqual(members.isAbsent(null), false);
    assert.deepStrictEqual(
        members.attendingMembers(roster).map((member) => members.memberName(member)),
        ["Andi", "Citra"]
    );
    assert.strictEqual(members.attendingCount(roster), 2);
    assert.strictEqual(members.absentCount(roster), 1);
    assert.deepStrictEqual(members.attendingMembers(null), []);
});

test("setAbsent toggles the flag without deleting or mutating members", () => {
    const roster = [
        { name: "Andi", gender: "male" },
        { name: "Budi", gender: "" }
    ];

    const marked = members.setAbsent(roster, 0, true);
    assert.deepStrictEqual(marked, [
        { name: "Andi", gender: "male", absent: true },
        { name: "Budi", gender: "" }
    ]);
    assert.deepStrictEqual(roster[0], { name: "Andi", gender: "male" });

    const cleared = members.setAbsent(marked, 0, false);
    assert.deepStrictEqual(cleared[0], { name: "Andi", gender: "male" });
    assert.strictEqual(Object.prototype.hasOwnProperty.call(cleared[0], "absent"), false);
    assert.strictEqual(members.setAbsent(roster, 9, true), roster);
    assert.strictEqual(members.setAbsent(null, 0, true), null);
});

test("copyMember and renameMember preserve the absent flag", () => {
    const copied = members.copyMember({ name: "Andi", gender: "male", absent: true });
    assert.deepStrictEqual(copied, { name: "Andi", gender: "male", absent: true });
    assert.deepStrictEqual(members.copyMember({ name: "Budi", gender: "female" }), {
        name: "Budi",
        gender: "female"
    });

    const renamed = members.renameMember(
        [{ name: "Andi", gender: "male", absent: true }],
        0,
        "Andi Pratama",
        "male"
    );
    assert.deepStrictEqual(renamed.members, [
        { name: "Andi Pratama", gender: "male", absent: true }
    ]);
});

test("attending members can be grouped while absent members stay untouched", () => {
    const roster = [
        { name: "Andi", gender: "male", absent: true },
        ...Array.from({ length: 5 }, (_, index) => ({ name: `Hadir ${index + 1}`, gender: "" }))
    ];
    const attending = members.attendingMembers(roster);
    const groups = grouping.createGroups(attending, 2);
    const flat = groups.flatMap((group) => group.members.map((member) => member.name));

    assert.strictEqual(flat.length, 5);
    assert.ok(!flat.includes("Andi"));
    assert.strictEqual(roster.length, 6);
    assert.strictEqual(roster[0].absent, true);
});

console.log("\nhistory");

test("createSession stores the full session shape", () => {
    const groups = grouping.createGroups(["A", "B", "C"], 2);
    const session = history.createSession(["A", "B", "C"], 2, groups, new Date("2026-11-17T10:30:00+07:00"));
    assert.match(session.id, /^session-/);
    assert.strictEqual(session.createdAt, "2026-11-17T03:30:00.000Z");
    assert.match(session.name, /^Sesi /);
    assert.deepStrictEqual(session.members, [
        { name: "A", gender: "" },
        { name: "B", gender: "" },
        { name: "C", gender: "" }
    ]);
    assert.strictEqual(session.groupCount, 2);
    assert.strictEqual(session.groups.length, 2);
    assert.notStrictEqual(session.groups, groups);
});

test("sameRoster compares names case-insensitively and checks group count and gender", () => {
    const session = { members: ["Andi", "Budi"], groupCount: 2 };
    assert.strictEqual(history.sameRoster(session, ["andi", "BUDI"], 2), true);
    assert.strictEqual(history.sameRoster(session, ["Andi", "Budi"], 1), false);
    assert.strictEqual(history.sameRoster(session, ["Andi"], 2), false);
    assert.strictEqual(history.sameRoster(null, ["Andi"], 1), false);

    const gendered = {
        members: [{ name: "Andi", gender: "male" }],
        groupCount: 1
    };
    assert.strictEqual(history.sameRoster(gendered, [{ name: "andi", gender: "male" }], 1), true);
    assert.strictEqual(history.sameRoster(gendered, [{ name: "Andi", gender: "female" }], 1), false);
    assert.strictEqual(history.sameRoster(gendered, [{ name: "Andi", gender: "" }], 1), false);
});

test("upsert updates the active session when roster and count match", () => {
    const first = history.createSession(["A", "B"], 2, grouping.createGroups(["A", "B"], 2));
    const state = { history: [first], activeSessionId: first.id };
    const nextGroups = grouping.createGroups(["A", "B"], 2);
    const result = history.upsert(state.history, state.activeSessionId, {
        members: ["A", "B"],
        groupCount: 2,
        groups: nextGroups
    });

    assert.strictEqual(result.updated, true);
    assert.strictEqual(result.history.length, 1);
    assert.strictEqual(result.session.id, first.id);
    assert.notStrictEqual(result.session.groups, first.groups);
    assert.deepStrictEqual(result.history[0].members, [
        { name: "A", gender: "" },
        { name: "B", gender: "" }
    ]);
});

test("upsert adds a new session when the roster or count changes", () => {
    const first = history.createSession(["A", "B"], 2, grouping.createGroups(["A", "B"], 2));
    const result = history.upsert([first], first.id, {
        members: ["A", "B", "C"],
        groupCount: 3,
        groups: grouping.createGroups(["A", "B", "C"], 3)
    });

    assert.strictEqual(result.updated, false);
    assert.strictEqual(result.history.length, 2);
    assert.notStrictEqual(result.session.id, first.id);
    assert.strictEqual(result.history[0].id, result.session.id);
});

test("upsert never exceeds the 20 session cap", () => {
    let sessions = [];
    let activeId = null;
    for (let index = 0; index < 25; index += 1) {
        const roster = [`Anggota ${index}`];
        const result = history.upsert(sessions, activeId, {
            members: roster,
            groupCount: 1,
            groups: grouping.createGroups(roster, 1)
        });
        sessions = result.history;
        activeId = result.session.id;
    }

    assert.strictEqual(sessions.length, 20);
    assert.strictEqual(sessions[0].members[0].name, "Anggota 24");
});

test("sameRoster distinguishes attendance flags and sessions keep absent members", () => {
    const roster = [
        { name: "Andi", gender: "male", absent: true },
        { name: "Budi", gender: "" },
        { name: "Citra", gender: "female" }
    ];
    const session = history.createSession(
        roster,
        2,
        grouping.createGroups(roster.slice(1), 2)
    );

    assert.deepStrictEqual(session.members[0], { name: "Andi", gender: "male", absent: true });
    assert.strictEqual(history.sameRoster(session, roster, 2), true);
    assert.strictEqual(history.sameRoster(session, roster.map((member) => (
        member.absent ? { name: member.name, gender: member.gender } : member
    )), 2), false);
});

test("find and remove work by session id", () => {
    const first = history.createSession(["A"], 1, grouping.createGroups(["A"], 1));
    const second = history.createSession(["B"], 1, grouping.createGroups(["B"], 1));
    const sessions = [first, second];

    assert.strictEqual(history.find(sessions, second.id), second);
    assert.strictEqual(history.find(sessions, "missing"), null);
    assert.deepStrictEqual(history.remove(sessions, first.id), [second]);
    assert.deepStrictEqual(history.remove(sessions, "missing"), sessions);
});

console.log("\nstorage");

function validSession(name) {
    const roster = [name];
    return history.createSession(roster, 1, grouping.createGroups(roster, 1));
}

test("read reports empty storage and starts clean", () => {
    store.clear();
    const result = storage.read();
    assert.strictEqual(result.status, "empty");
    assert.strictEqual(result.data.members.length, 0);
    assert.strictEqual(result.data.settings.theme, "light");
    assert.strictEqual(result.data.version, 2);
});

test("write persists validated data and read restores it", () => {
    const groups = grouping.createGroups(["Andi", "Budi", "Citra"], 2);
    const session = history.createSession(["Andi", "Budi", "Citra"], 2, groups);
    const payload = {
        ...storage.createDefault(),
        members: ["Andi", "Budi", "Citra"],
        groupCount: 2,
        groups,
        history: [session],
        activeSessionId: session.id,
        savedClasses: [{
            id: "class-1",
            name: "X IPA 1",
            createdAt: "2026-11-17T03:30:00.000Z",
            members: ["Andi", { name: "Budi", gender: "male", absent: true }]
        }],
        settings: { theme: "dark" }
    };

    const saved = storage.write(payload);
    assert.strictEqual(saved.ok, true);

    const restored = storage.read();
    assert.strictEqual(restored.status, "ok");
    assert.deepStrictEqual(restored.data.members, [
        { name: "Andi", gender: "" },
        { name: "Budi", gender: "" },
        { name: "Citra", gender: "" }
    ]);
    assert.strictEqual(restored.data.settings.theme, "dark");
    assert.strictEqual(restored.data.history.length, 1);
    assert.strictEqual(restored.data.activeSessionId, session.id);
    assert.strictEqual(restored.data.savedClasses.length, 1);
    assert.strictEqual(restored.data.savedClasses[0].name, "X IPA 1");
    assert.deepStrictEqual(restored.data.savedClasses[0].members, [
        { name: "Andi", gender: "" },
        { name: "Budi", gender: "male", absent: true }
    ]);
});

test("update mutates stored data and remove clears it", () => {
    store.clear();
    storage.write({ ...storage.createDefault(), members: ["Andi"] });
    const updated = storage.update((data) => {
        data.settings.theme = "dark";
        return data;
    });

    assert.strictEqual(updated.ok, true);
    assert.strictEqual(storage.read().data.settings.theme, "dark");
    assert.strictEqual(storage.remove().ok, true);
    assert.strictEqual(storage.read().status, "empty");
});

test("broken JSON and wrong versions are reported as invalid", () => {
    store.set(storage.KEY, "{broken json");
    assert.strictEqual(storage.read().status, "invalid");

    store.set(storage.KEY, JSON.stringify({ version: 3 }));
    assert.strictEqual(storage.read().status, "invalid");

    store.set(storage.KEY, JSON.stringify(null));
    assert.strictEqual(storage.read().status, "invalid");
});

test("validate normalizes members, groups, counts, history, and theme", () => {
    const sessions = Array.from({ length: 25 }, (_, index) => validSession(`Sesi ${index}`));
    const data = storage.validate({
        version: 1,
        members: ["  Andi  ", "andi", "Budi", "", 42],
        groupCount: 99,
        groups: [
            { id: "g1", name: "  Tim Satu ", members: ["Andi", "Andi", "Budi"] },
            { id: "g2", name: "", members: [] },
            { id: "g3", name: "", members: ["Budi"] },
            "not a group"
        ],
        history: sessions,
        activeSessionId: sessions[0].id,
        settings: { theme: "neon" },
        updatedAt: "not a date"
    });

    assert.deepStrictEqual(data.members, [
        { name: "Andi", gender: "" },
        { name: "Budi", gender: "" }
    ]);
    assert.strictEqual(data.groupCount, 2);
    assert.deepStrictEqual(data.groups, [
        {
            id: "g1",
            name: "Tim Satu",
            members: [
                { name: "Andi", gender: "" },
                { name: "Budi", gender: "" }
            ]
        },
        {
            id: "g3",
            name: "Kelompok 3",
            members: [{ name: "Budi", gender: "" }]
        }
    ]);
    assert.strictEqual(data.history.length, 20);
    assert.strictEqual(data.activeSessionId, sessions[0].id);
    assert.strictEqual(data.settings.theme, "light");
    assert.ok(!Number.isNaN(Date.parse(data.updatedAt)));
});

test("validate migrates version 1 string members and keeps stored genders", () => {
    const data = storage.validate({
        version: 1,
        members: ["Andi", { name: "Budi", gender: "female" }, { name: "Citra", gender: "unknown" }],
        groupCount: 2,
        groups: [
            { id: "g1", name: "Tim Satu", members: ["Andi", { name: "Budi", gender: "female" }] }
        ],
        history: [],
        activeSessionId: null,
        settings: { theme: "dark" }
    });

    assert.strictEqual(data.version, 2);
    assert.deepStrictEqual(data.members, [
        { name: "Andi", gender: "" },
        { name: "Budi", gender: "female" },
        { name: "Citra", gender: "" }
    ]);
    assert.deepStrictEqual(data.groups[0].members, [
        { name: "Andi", gender: "" },
        { name: "Budi", gender: "female" }
    ]);
    assert.strictEqual(data.settings.theme, "dark");
});

test("validate keeps absent members on the roster and strips them from groups", () => {
    const session = history.createSession(
        [
            { name: "Andi", gender: "male", absent: true },
            { name: "Budi", gender: "" }
        ],
        1,
        grouping.createGroups([{ name: "Budi", gender: "" }], 1)
    );
    const data = storage.validate({
        version: 2,
        members: [
            { name: "Andi", gender: "male", absent: true },
            { name: "Budi", gender: "" },
            { name: "Citra", absent: "yes" }
        ],
        groupCount: 1,
        groups: [
            {
                id: "g1",
                name: "Satu",
                members: [{ name: "Andi", absent: true }, { name: "Budi" }]
            }
        ],
        history: [session],
        activeSessionId: session.id,
        settings: { theme: "light" }
    });

    assert.deepStrictEqual(data.members, [
        { name: "Andi", gender: "male", absent: true },
        { name: "Budi", gender: "" },
        { name: "Citra", gender: "" }
    ]);
    assert.deepStrictEqual(data.groups[0].members, [{ name: "Budi", gender: "" }]);
    assert.deepStrictEqual(data.history[0].members[0], { name: "Andi", gender: "male", absent: true });
    assert.deepStrictEqual(data.history[0].groups[0].members, [{ name: "Budi", gender: "" }]);
});

test("validate drops an active id that is not in history", () => {
    const session = validSession("Andi");
    const data = storage.validate({
        version: 1,
        members: ["Andi"],
        history: [session],
        activeSessionId: "missing"
    });
    assert.strictEqual(data.activeSessionId, null);
});

test("quota errors are reported without losing in-memory state", () => {
    store.clear();
    const original = window.localStorage.setItem;
    window.localStorage.setItem = () => {
        throw new DOMException("Quota exceeded", "QuotaExceededError");
    };

    const result = storage.write({ ...storage.createDefault(), members: ["Andi"] });
    window.localStorage.setItem = original;

    assert.deepStrictEqual(result, { ok: false, code: "quota" });
    assert.strictEqual(store.get(storage.KEY), undefined);
});

test("unavailable storage is reported and reads fall back to defaults", () => {
    const originalGet = window.localStorage.getItem;
    const originalSet = window.localStorage.setItem;
    window.localStorage.getItem = () => {
        throw new DOMException("Denied", "SecurityError");
    };
    window.localStorage.setItem = () => {
        throw new DOMException("Denied", "SecurityError");
    };

    const result = storage.read();
    window.localStorage.getItem = originalGet;
    window.localStorage.setItem = originalSet;

    assert.strictEqual(result.status, "unavailable");
    assert.strictEqual(result.data.members.length, 0);
});

console.log("\ntahap 2: opsi lanjutan");

test("defaultOptions and normalizeOptions sanitize rules against the roster", () => {
    const roster = [
        { name: "Andi", gender: "male" },
        { name: "Budi", gender: "" },
        { name: "Citra", gender: "female" }
    ];

    assert.deepStrictEqual(grouping.defaultOptions(), {
        avoidRepeatedPairs: false,
        leaders: false,
        topics: false,
        rules: { together: [], separate: [] }
    });

    assert.deepStrictEqual(grouping.normalizeOptions({
        avoidRepeatedPairs: 1,
        leaders: "yes",
        topics: 1,
        rules: {
            together: [
                ["andi", "BUDI"],
                ["Andi", "Budi"],
                ["Andi", "Andi"],
                ["Andi", "Tidak Ada"],
                ["Andi"]
            ],
            separate: [["Budi", "Citra"]]
        }
    }, roster), {
        avoidRepeatedPairs: false,
        leaders: false,
        topics: false,
        rules: {
            together: [["Andi", "Budi"]],
            separate: [["Budi", "Citra"]]
        }
    });

    assert.deepStrictEqual(grouping.normalizeOptions({
        topics: true,
        rules: {
            together: [["Budi", "Andi"]],
            separate: [["andi", "budi"], ["Andi", "Citra"]]
        }
    }, roster), {
        avoidRepeatedPairs: false,
        leaders: false,
        topics: true,
        rules: {
            together: [],
            separate: [["Andi", "Citra"]]
        }
    });
});

test("addRule validates, deduplicates, and rejects direct or transitive conflicts", () => {
    const roster = [
        { name: "Andi", gender: "" },
        { name: "Budi", gender: "" },
        { name: "Citra", gender: "" }
    ];
    const empty = { together: [], separate: [] };

    const together = grouping.addRule(empty, "together", "Andi", "Budi", roster);
    assert.strictEqual(together.ok, true);
    assert.deepStrictEqual(together.rules, { together: [["Andi", "Budi"]], separate: [] });
    assert.deepStrictEqual(empty, { together: [], separate: [] });

    assert.match(grouping.addRule(together.rules, "together", "Budi", "Andi", roster).message, /sudah ada/);
    assert.match(grouping.addRule(together.rules, "separate", "Budi", "Andi", roster).message, /bentrok/);
    assert.strictEqual(grouping.addRule(together.rules, "together", "Andi", "Citra", roster).ok, true);

    const chained = grouping.addRule(together.rules, "together", "Andi", "Citra", roster);
    assert.strictEqual(chained.ok, true);
    const conflict = grouping.addRule(chained.rules, "separate", "Budi", "Citra", roster);
    assert.strictEqual(conflict.ok, false);
    assert.match(conflict.message, /Aturan bentrok: Budi dan Citra/);

    assert.match(grouping.addRule(empty, "other", "Andi", "Budi", roster).message, /Jenis aturan/);
    assert.match(grouping.addRule(empty, "together", "", "Budi", roster).message, /dua anggota/);
    assert.match(grouping.addRule(empty, "together", "Andi", "andi", roster).message, /berbeda/);
    assert.match(grouping.addRule(empty, "together", "Andi", "Tidak Ada", roster).message, /tidak ditemukan/);

    const separate = grouping.addRule(empty, "separate", "Citra", "Andi", roster);
    assert.strictEqual(separate.ok, true);
    assert.deepStrictEqual(separate.rules.separate, [["Andi", "Citra"]]);
});

test("removeRule and reconcileRules edit rules without mutating the source", () => {
    const rules = {
        together: [["Andi", "Budi"], ["Citra", "Dewi"]],
        separate: [["Budi", "Citra"]]
    };
    const removed = grouping.removeRule(rules, "together", 0);
    assert.deepStrictEqual(removed, {
        together: [["Citra", "Dewi"]],
        separate: [["Budi", "Citra"]]
    });
    assert.strictEqual(rules.together.length, 2);

    assert.deepStrictEqual(grouping.removeRule(rules, "separate", 5), rules);
    assert.deepStrictEqual(grouping.removeRule(rules, "unknown", 0), rules);

    const roster = [
        { name: "Andi Pratama", gender: "" },
        { name: "Budi", gender: "" },
        { name: "Citra", gender: "" }
    ];
    assert.deepStrictEqual(grouping.reconcileRules(rules, roster, { andi: "Andi Pratama" }), {
        together: [["Andi Pratama", "Budi"]],
        separate: [["Budi", "Citra"]]
    });
    assert.deepStrictEqual(grouping.reconcileRules(rules, roster, {}), {
        together: [],
        separate: [["Budi", "Citra"]]
    });
});

test("createGroups honors together and separate rules while balancing sizes", () => {
    const roster = [
        { name: "Andi", gender: "male" },
        { name: "Budi", gender: "male" },
        { name: "Citra", gender: "female" },
        { name: "Dewi", gender: "female" },
        { name: "Eka", gender: "" },
        { name: "Fajar", gender: "" },
        { name: "Gita", gender: "female" }
    ];
    const rules = {
        together: [["Andi", "Budi"]],
        separate: [["Andi", "Citra"], ["Budi", "Dewi"]]
    };

    for (let run = 0; run < 30; run += 1) {
        const groups = grouping.createGroups(roster, 3, { rules });
        assert.deepStrictEqual(groups.map((group) => group.members.length).sort(), [2, 2, 3]);

        const groupOf = (name) => groups.findIndex((group) => (
            group.members.some((member) => members.memberName(member) === name)
        ));
        assert.strictEqual(groupOf("Andi"), groupOf("Budi"));
        assert.notStrictEqual(groupOf("Andi"), groupOf("Citra"));
        assert.notStrictEqual(groupOf("Budi"), groupOf("Dewi"));
        assert.strictEqual(grouping.evaluateRules(groups, roster, rules).ok, true);
        assert.strictEqual(groups.flatMap((group) => group.members).length, 7);
    }
});

test("evaluateRules reports together and separate violations", () => {
    const roster = [{ name: "Andi" }, { name: "Budi" }, { name: "Citra" }];
    const groups = [
        { id: "g1", name: "Satu", members: [{ name: "Andi" }, { name: "Budi" }] },
        { id: "g2", name: "Dua", members: [{ name: "Citra" }] }
    ];
    const rules = {
        together: [["Andi", "Citra"]],
        separate: [["Andi", "Budi"], ["Andi", "Tidak Ada"]]
    };
    const result = grouping.evaluateRules(groups, roster, rules);
    assert.strictEqual(result.ok, false);
    assert.deepStrictEqual(result.violations, [
        { type: "together", a: "Andi", b: "Citra" },
        { type: "separate", a: "Andi", b: "Budi" }
    ]);
});

test("createGroups reports clear errors for impossible rule combinations", () => {
    const roster = ["Andi", "Budi", "Citra"].map((name) => ({ name, gender: "" }));

    assert.throws(() => grouping.createGroups(roster, 2, {
        rules: { together: [["Andi", "Budi"]], separate: [["Andi", "Budi"]] }
    }), /Aturan bentrok/);

    assert.throws(() => grouping.createGroups(roster, 2, {
        rules: { together: [["Andi", "Budi"], ["Budi", "Citra"]], separate: [] }
    }), /melebihi kapasitas/);

    assert.throws(() => grouping.createGroups(roster, 2, {
        rules: {
            together: [],
            separate: [["Andi", "Budi"], ["Andi", "Citra"], ["Budi", "Citra"]]
        }
    }), /Aturan "jangan sekelompok" tidak dapat dipenuhi/);

    const eight = Array.from({ length: 8 }, (_, index) => `Anggota ${index + 1}`);
    assert.throws(() => grouping.createGroups(eight, 3, {
        rules: {
            together: [
                ["Anggota 1", "Anggota 2"],
                ["Anggota 3", "Anggota 4"],
                ["Anggota 5", "Anggota 6"],
                ["Anggota 7", "Anggota 8"]
            ],
            separate: []
        }
    }), /Aturan "harus bersama" tidak dapat dipenuhi/);
});

test("generatePairCounts and computeGroupingStats count saved pairs", () => {
    const history = [
        {
            groups: [
                { members: [{ name: "Andi" }, { name: "Budi" }, { name: "Citra" }] },
                { members: ["Dewi", "Eka"] }
            ]
        },
        {
            groups: [
                { members: ["andi", "Budi"] },
                { members: [{ name: "Citra" }] }
            ]
        }
    ];
    const keys = new Set(["andi", "budi", "citra", "dewi", "eka", "fajar"]);
    const counts = grouping.generatePairCounts(history, keys);

    assert.strictEqual(counts.get("andi\u0000budi"), 2);
    assert.strictEqual(counts.get("andi\u0000citra"), 1);
    assert.strictEqual(counts.get("dewi\u0000eka"), 1);
    assert.strictEqual(counts.has("dewi\u0000fajar"), false);

    const groups = [
        { id: "g1", name: "Satu", members: [{ name: "Andi" }, { name: "Budi" }] },
        { id: "g2", name: "Dua", members: ["Citra", "Dewi"] }
    ];
    assert.deepStrictEqual(grouping.computeGroupingStats(groups, counts, true), {
        avoidPairs: true,
        totalPairs: 2,
        repeatedPairs: 1,
        repeatOccurrences: 2
    });
});

test("avoidRepeatedPairs finds fresh pairs when possible and minimizes repeats otherwise", () => {
    const roster = ["Andi", "Budi", "Citra", "Dewi", "Eka", "Fajar"];
    const keys = new Set(roster.map((name) => name.toLowerCase()));
    const history = [{
        groups: [
            { members: ["Andi", "Budi", "Citra"] },
            { members: ["Dewi", "Eka", "Fajar"] }
        ]
    }];
    const counts = grouping.generatePairCounts(history, keys);

    for (let run = 0; run < 30; run += 1) {
        const groups = grouping.createGroups(roster, 3, { avoidRepeatedPairs: true, pairCounts: counts });
        const stats = grouping.computeGroupingStats(groups, counts, true);
        assert.strictEqual(stats.totalPairs, 3);
        assert.strictEqual(stats.repeatedPairs, 0);
    }

    for (let run = 0; run < 15; run += 1) {
        const groups = grouping.createGroups(roster, 2, { avoidRepeatedPairs: true, pairCounts: counts });
        const stats = grouping.computeGroupingStats(groups, counts, true);
        assert.strictEqual(stats.repeatedPairs, 2);
    }

    const withoutPairHistory = grouping.createGroups(roster, 2, {
        avoidRepeatedPairs: true,
        pairCounts: new Map()
    });
    assert.deepStrictEqual(withoutPairHistory.map((group) => group.members.length).sort(), [3, 3]);
});

test("assignLeaders picks a random member per group and createGroups adds labels on request", () => {
    const groups = [
        { id: "g1", name: "Satu", members: [{ name: "Andi" }, { name: "Budi" }, { name: "Citra" }] },
        { id: "g2", name: "Dua", members: ["Dewi"] }
    ];
    const seen = new Set();

    for (let run = 0; run < 80; run += 1) {
        const assigned = grouping.assignLeaders(groups);
        assert.ok(["Andi", "Budi", "Citra"].includes(assigned[0].leader));
        assert.strictEqual(assigned[1].leader, "Dewi");
        assert.strictEqual(assigned[0].members, groups[0].members);
        assert.strictEqual(groups[0].leader, undefined);
        seen.add(assigned[0].leader);
    }
    assert.deepStrictEqual([...seen].sort(), ["Andi", "Budi", "Citra"]);

    const withLeaders = grouping.createGroups(["Andi", "Budi", "Citra", "Dewi"], 2, { leaders: true });
    withLeaders.forEach((group) => {
        assert.ok(group.members.includes(group.leader));
    });

    const withoutLeaders = grouping.createGroups(["Andi", "Budi", "Citra", "Dewi"], 2);
    withoutLeaders.forEach((group) => {
        assert.strictEqual(Object.prototype.hasOwnProperty.call(group, "leader"), false);
    });
});

test("history sessions clone options and group leaders and upsert keeps them", () => {
    const options = {
        avoidRepeatedPairs: true,
        leaders: true,
        rules: { together: [["Andi", "Budi"]], separate: [] }
    };
    const groups = grouping.createGroups(["Andi", "Budi", "Citra"], 2, {
        rules: options.rules,
        leaders: true
    });
    const session = history.createSession(
        ["Andi", "Budi", "Citra"],
        2,
        groups,
        new Date("2026-11-17T10:30:00+07:00"),
        options
    );
    const snapshot = JSON.parse(JSON.stringify(session));

    options.avoidRepeatedPairs = false;
    options.rules.together[0][0] = "Berubah";
    groups[0].leader = "Berubah";
    assert.deepStrictEqual(session, snapshot);

    const freshGroups = grouping.createGroups(["Andi", "Budi", "Citra"], 2, {
        rules: options.rules,
        leaders: true
    });
    const kept = history.upsert([session], session.id, {
        members: ["Andi", "Budi", "Citra"],
        groupCount: 2,
        groups: freshGroups
    });
    assert.strictEqual(kept.updated, true);
    assert.deepStrictEqual(kept.session.options, session.options);
    assert.deepStrictEqual(kept.session.groups, freshGroups.map((group) => ({
        ...group,
        members: group.members.map((member) => members.copyMember(member))
    })));

    const updated = history.upsert([session], session.id, {
        members: ["Andi", "Budi", "Citra"],
        groupCount: 2,
        groups: freshGroups,
        options: { ...session.options, avoidRepeatedPairs: false }
    });
    assert.strictEqual(updated.session.options.avoidRepeatedPairs, false);

    const legacy = history.createSession(["Andi", "Budi"], 1, grouping.createGroups(["Andi", "Budi"], 1));
    assert.deepStrictEqual(legacy.options, grouping.defaultOptions());
});

test("storage validates options and group leaders while staying backward compatible", () => {
    const legacy = storage.validate({
        version: 1,
        members: ["Andi", "Budi"],
        groupCount: 1,
        groups: [{ id: "g1", name: "Satu", members: ["Andi", "Budi"] }]
    });
    assert.deepStrictEqual(legacy.options, grouping.defaultOptions());
    assert.strictEqual(Object.prototype.hasOwnProperty.call(legacy.groups[0], "leader"), false);

    const conflict = storage.validate({
        version: 2,
        members: ["Andi", "Budi"],
        options: {
            rules: { together: [["Andi", "Budi"]], separate: [["Budi", "Andi"]] }
        }
    });
    assert.deepStrictEqual(conflict.options.rules, { together: [], separate: [] });

    const options = {
        avoidRepeatedPairs: true,
        leaders: true,
        rules: { together: [["Andi", "Budi"]], separate: [] }
    };
    const sessionGroups = grouping.createGroups(["Andi", "Budi", "Citra"], 2, {
        rules: options.rules,
        leaders: true
    });
    const session = history.createSession(["Andi", "Budi", "Citra"], 2, sessionGroups, undefined, options);

    const data = storage.validate({
        version: 2,
        members: [
            { name: "Andi", gender: "male" },
            { name: "Budi", gender: "male" },
            { name: "Citra", gender: "female" },
            { name: "Dewi", gender: "female" }
        ],
        groupCount: 2,
        groups: [
            { id: "g1", name: "Satu", leader: " budi ", members: [{ name: "Andi" }, { name: "Budi" }] },
            { id: "g2", name: "Dua", leader: "Tidak Ada", members: [{ name: "Citra" }, { name: "Dewi" }] }
        ],
        history: [session],
        activeSessionId: session.id,
        options: {
            avoidRepeatedPairs: true,
            leaders: true,
            rules: {
                together: [["andi", "BUDI"], ["Andi", "Budi"], ["Andi", "Tidak Ada"], ["Andi", "Andi"]],
                separate: [["Budi", "Citra"], ["Citra", "Tidak Ada"]]
            }
        },
        settings: { theme: "dark" }
    });

    assert.deepStrictEqual(data.options, {
        avoidRepeatedPairs: true,
        leaders: true,
        topics: false,
        rules: {
            together: [["Andi", "Budi"]],
            separate: [["Budi", "Citra"]]
        }
    });
    assert.deepStrictEqual(data.groups[0], {
        id: "g1",
        name: "Satu",
        leader: "Budi",
        members: [{ name: "Andi", gender: "" }, { name: "Budi", gender: "" }]
    });
    assert.strictEqual(Object.prototype.hasOwnProperty.call(data.groups[1], "leader"), false);
    assert.deepStrictEqual(data.history[0].options, session.options);
    assert.strictEqual(data.history[0].groups[0].leader, session.groups[0].leader);
    assert.deepStrictEqual(storage.validate(data).options, data.options);
});

test("exported text includes group leaders and absence notes", () => {
    const groups = [
        {
            id: "g1",
            name: "Tim Satu",
            leader: "Andi",
            members: [{ name: "Andi", gender: "male" }, { name: "Budi", gender: "" }]
        },
        { id: "g2", name: "Tim Dua", members: ["Citra"] }
    ];
    const meta = {
        sessionName: "Sesi Uji",
        createdAt: "2026-11-17T03:30:00.000Z",
        memberCount: 3,
        groupCount: 2,
        absentCount: 1,
        stale: false
    };
    const text = exporter.formatAll(groups, meta);

    assert.match(text, /3 anggota, 2 kelompok, 1 anggota tidak hadir/);
    assert.match(text, /1\. Tim Satu \(2 anggota\)\nKetua: Andi\n1\. Andi \(Laki-laki\)\n2\. Budi/);
    assert.match(text, /2\. Tim Dua \(1 anggota\)\n1\. Citra/);
    assert.ok(!/2\. Tim Dua \(1 anggota\)\nKetua:/.test(text));

    assert.strictEqual(
        exporter.formatGroup(groups[0]),
        "Tim Satu (2 anggota)\nKetua: Andi\n1. Andi (Laki-laki)\n2. Budi\n"
    );
    assert.strictEqual(exporter.formatGroup(groups[1]), "Tim Dua (1 anggota)\n1. Citra\n");
});

console.log("\ntahap 3: topik, cadangan JSON, dan PWA");

test("assignTopics assigns unique random topics and createGroups adds them on request", () => {
    assert.ok(grouping.TASK_TOPICS.length >= 12);
    assert.strictEqual(new Set(grouping.TASK_TOPICS).size, grouping.TASK_TOPICS.length);

    const groups = Array.from({ length: 8 }, (_, index) => ({
        id: `g${index + 1}`,
        name: `Kelompok ${index + 1}`,
        members: [{ name: `Anggota ${index + 1}` }]
    }));
    const assigned = grouping.assignTopics(groups);

    assert.strictEqual(assigned.length, groups.length);
    assert.strictEqual(new Set(assigned.map((group) => group.topic)).size, groups.length);
    assigned.forEach((group, index) => {
        assert.ok(grouping.TASK_TOPICS.includes(group.topic));
        assert.strictEqual(group.members, groups[index].members);
        assert.strictEqual(groups[index].topic, undefined);
    });

    const manyGroups = Array.from({ length: grouping.TASK_TOPICS.length + 5 }, (_, index) => ({
        id: `m${index + 1}`,
        name: `Tim ${index + 1}`,
        members: [{ name: `Orang ${index + 1}` }]
    }));
    const manyAssigned = grouping.assignTopics(manyGroups);
    manyAssigned.forEach((group) => assert.ok(grouping.TASK_TOPICS.includes(group.topic)));
    for (let index = 1; index < manyAssigned.length; index += 1) {
        assert.notStrictEqual(manyAssigned[index].topic, manyAssigned[index - 1].topic);
    }

    const withTopics = grouping.createGroups(["Andi", "Budi", "Citra", "Dewi", "Eka"], 2, { topics: true });
    withTopics.forEach((group) => assert.ok(grouping.TASK_TOPICS.includes(group.topic)));
    assert.notStrictEqual(withTopics[0].topic, withTopics[1].topic);
    assert.ok(withTopics[0].leader === undefined);

    const withoutTopics = grouping.createGroups(["Andi", "Budi"], 2);
    withoutTopics.forEach((group) => {
        assert.strictEqual(Object.prototype.hasOwnProperty.call(group, "topic"), false);
    });
});

test("storage, history, and exports keep topics backward compatible", () => {
    const sessionOptions = {
        avoidRepeatedPairs: false,
        leaders: true,
        topics: true,
        rules: { together: [], separate: [] }
    };
    const data = storage.validate({
        version: 2,
        members: ["Andi", "Budi", "Citra"],
        groupCount: 2,
        groups: [
            { id: "g1", name: "Satu", leader: "andi", topic: "  Literasi   keuangan ", members: ["Andi", "Budi"] },
            { id: "g2", name: "Dua", topic: 42, members: ["Citra"] }
        ],
        history: [{
            id: "s1",
            name: "Sesi Topik",
            createdAt: "2026-11-17T03:30:00.000Z",
            members: ["Andi", "Budi", "Citra"],
            groupCount: 2,
            groups: [
                { id: "g1", name: "Satu", leader: "Andi", topic: "Energi terbarukan", members: ["Andi", "Budi"] },
                { id: "g2", name: "Dua", topic: "Kolaborasi dalam tim", members: ["Citra"] }
            ],
            options: sessionOptions
        }],
        activeSessionId: "s1",
        options: sessionOptions,
        settings: { theme: "dark" }
    });

    assert.strictEqual(data.groups[0].topic, "Literasi keuangan");
    assert.strictEqual(data.groups[0].leader, "Andi");
    assert.strictEqual(Object.prototype.hasOwnProperty.call(data.groups[1], "topic"), false);
    assert.strictEqual(data.history[0].groups[0].topic, "Energi terbarukan");
    assert.strictEqual(data.history[0].groups[1].topic, "Kolaborasi dalam tim");
    assert.strictEqual(data.history[0].options.topics, true);
    assert.strictEqual(data.options.topics, true);

    const legacy = storage.validate({
        version: 2,
        members: ["Andi", "Budi"],
        groupCount: 1,
        groups: [{ id: "g1", name: "Satu", members: ["Andi", "Budi"] }]
    });
    assert.strictEqual(Object.prototype.hasOwnProperty.call(legacy.groups[0], "topic"), false);
    assert.strictEqual(legacy.options.topics, false);

    const session = history.createSession(
        ["Andi", "Budi"],
        1,
        [{ id: "g1", name: "Satu", leader: "Andi", topic: "Gaya hidup sehat", members: ["Andi", "Budi"] }],
        new Date("2026-11-17T10:30:00+07:00"),
        sessionOptions
    );
    assert.strictEqual(session.groups[0].topic, "Gaya hidup sehat");
    assert.strictEqual(session.options.topics, true);
    sessionOptions.topics = false;
    assert.strictEqual(session.options.topics, true);

    const groups = [
        {
            id: "g1",
            name: "Tim Satu",
            leader: "Andi",
            topic: "Teknologi ramah lingkungan",
            members: [{ name: "Andi", gender: "male" }, { name: "Budi", gender: "" }]
        },
        { id: "g2", name: "Tim Dua", members: ["Citra"] }
    ];
    const text = exporter.formatAll(groups, {
        sessionName: "Sesi Uji",
        createdAt: "2026-11-17T03:30:00.000Z",
        memberCount: 3,
        groupCount: 2,
        absentCount: 0,
        stale: false
    });
    assert.match(text, /1\. Tim Satu \(2 anggota\)\nKetua: Andi\nTopik: Teknologi ramah lingkungan\n1\. Andi/);
    assert.match(text, /2\. Tim Dua \(1 anggota\)\n1\. Citra/);

    assert.strictEqual(
        exporter.formatGroup(groups[0]),
        "Tim Satu (2 anggota)\nKetua: Andi\nTopik: Teknologi ramah lingkungan\n1. Andi (Laki-laki)\n2. Budi\n"
    );
    assert.strictEqual(exporter.formatGroup(groups[1]), "Tim Dua (1 anggota)\n1. Citra\n");
});

test("serialize and parseImport round-trip backup data and reject invalid JSON", () => {
    const sample = storage.validate({
        version: 2,
        members: [
            { name: "Andi", gender: "male" },
            { name: "Budi", gender: "", absent: true }
        ],
        groupCount: 1,
        groups: [{
            id: "g1",
            name: "Tim Satu",
            leader: "Andi",
            topic: "Keamanan data pribadi",
            members: ["Andi"]
        }],
        history: [{
            id: "s1",
            name: "Sesi Cadangan",
            createdAt: "2026-11-17T03:30:00.000Z",
            updatedAt: "2026-11-17T04:00:00.000Z",
            members: ["Andi", { name: "Budi", absent: true }],
            groupCount: 1,
            groups: [{
                id: "g1",
                name: "Tim Satu",
                leader: "Andi",
                topic: "Keamanan data pribadi",
                members: ["Andi"]
            }],
            options: {
                avoidRepeatedPairs: true,
                leaders: true,
                topics: true,
                rules: { together: [], separate: [] }
            }
        }],
        activeSessionId: "s1",
        options: {
            avoidRepeatedPairs: true,
            leaders: true,
            topics: true,
            rules: { together: [["Andi", "Budi"]], separate: [] }
        },
        settings: { theme: "dark" },
        updatedAt: "2026-11-17T04:05:00.000Z"
    });
    assert.ok(sample);
    assert.strictEqual(storage.serialize(null), null);

    const serialized = storage.serialize(sample);
    assert.ok(serialized.endsWith("\n"));
    const roundTrip = storage.parseImport(serialized);
    assert.strictEqual(roundTrip.ok, true);
    assert.deepStrictEqual(roundTrip.data, JSON.parse(JSON.stringify(sample)));
    assert.strictEqual(storage.parseImport(`\uFEFF\n${serialized}`).ok, true);
    assert.strictEqual(exporter.buildBackupFilename(new Date(2026, 10, 17, 12, 0, 0)), "DeTim-Data-2026-11-17.json");
    assert.strictEqual(exporter.buildBackupFilename(new Date(2026, 0, 5, 12, 0, 0)), "DeTim-Data-2026-01-05.json");
    assert.deepStrictEqual(exporter.downloadJson(""), { ok: false, code: "download" });

    const invalidCases = [
        [null, /tidak valid/i],
        ["", /kosong/i],
        ["bukan json", /bukan JSON/i],
        ["[]", /objek JSON/i],
        ['{"version":3,"members":[]}', /Versi data tidak didukung/],
        ['{"version":2}', /daftar anggota/],
        ['{"version":2,"members":[],"groups":{}}', /data kelompok/],
        ['{"version":2,"members":[],"history":{}}', /riwayat/],
        ['{"version":2,"members":[],"options":[]}', /opsi lanjutan/],
        ['{"version":2,"members":[],"settings":"dark"}', /pengaturan/],
        ['{"version":2,"members":[{"name":"   "}]}', /tidak berisi data yang valid/],
        ['{"version":2,"members":["Andi"],"groups":[{"name":"Kosong","members":[]}]}', /Data kelompok.*tidak valid/],
        ['{"version":2,"members":["Andi"],"history":[{"members":[],"groups":[]}]}', /Riwayat.*tidak valid/]
    ];
    invalidCases.forEach(([input, pattern]) => {
        const result = storage.parseImport(input);
        assert.strictEqual(result.ok, false, `expected invalid import for ${String(input)}`);
        assert.match(result.error, pattern);
    });
});

console.log("\nversi 2.5");

test("generation snapshot captures and restores groups, count, mode, history, and active session", () => {
    const roster = [
        { name: "Andi", gender: "male" },
        { name: "Budi", gender: "" },
        { name: "Citra", gender: "female" },
        { name: "Dewi", gender: "female" }
    ];
    const options = {
        avoidRepeatedPairs: false,
        leaders: true,
        topics: true,
        customTopics: ["Tema Lama"],
        rules: { together: [], separate: [] }
    };
    const oldGroups = grouping.createGroups(roster, 2, {
        leaders: true,
        topics: true,
        customTopics: options.customTopics
    });
    const oldSession = history.createSession(
        roster,
        2,
        oldGroups,
        new Date("2026-12-01T01:00:00.000Z"),
        options,
        { groupMode: "perGroup", maxPerGroup: 2 }
    );
    const state = {
        groups: oldGroups,
        groupCount: 2,
        groupMode: "perGroup",
        maxPerGroup: 2,
        history: [oldSession],
        activeSessionId: oldSession.id,
        members: roster
    };
    const expectedGroups = JSON.parse(JSON.stringify(oldGroups));
    const expectedHistory = JSON.parse(JSON.stringify([oldSession]));

    const snapshot = history.createGenerationSnapshot(state);
    assert.deepStrictEqual(snapshot.groups, expectedGroups);
    assert.strictEqual(snapshot.groupCount, 2);
    assert.strictEqual(snapshot.groupMode, "perGroup");
    assert.strictEqual(snapshot.maxPerGroup, 2);
    assert.strictEqual(snapshot.activeSessionId, oldSession.id);
    assert.deepStrictEqual(snapshot.history, expectedHistory);

    state.groups[0].name = "Diubah";
    state.groups[0].members[0].name = "Nama Baru";
    state.history[0].groups[0].name = "Riwayat Diubah";
    state.history[0].options.customTopics.push("Tema Baru");
    assert.deepStrictEqual(snapshot.groups, expectedGroups);
    assert.deepStrictEqual(snapshot.history, expectedHistory);

    const nextGroups = grouping.createGroups(roster, 2);
    const nextSession = history.createSession(
        roster,
        2,
        nextGroups,
        new Date("2026-12-02T01:00:00.000Z"),
        { rules: { together: [], separate: [] } }
    );
    state.groups = nextGroups;
    state.groupCount = 2;
    state.groupMode = "count";
    state.maxPerGroup = 4;
    state.history = [...state.history, nextSession];
    state.activeSessionId = nextSession.id;

    state.groups = snapshot.groups;
    state.groupCount = snapshot.groupCount;
    state.groupMode = snapshot.groupMode;
    state.maxPerGroup = snapshot.maxPerGroup;
    state.history = snapshot.history;
    state.activeSessionId = snapshot.activeSessionId;

    assert.deepStrictEqual(state.groups, expectedGroups);
    assert.strictEqual(state.groupCount, 2);
    assert.strictEqual(state.groupMode, "perGroup");
    assert.strictEqual(state.maxPerGroup, 2);
    assert.deepStrictEqual(state.history, expectedHistory);
    assert.strictEqual(state.activeSessionId, oldSession.id);

    const empty = history.createGenerationSnapshot({});
    assert.deepStrictEqual(empty, {
        groups: [],
        groupCount: 1,
        groupMode: "count",
        maxPerGroup: 5,
        history: [],
        activeSessionId: null
    });
});

test("parseMemberLine reads gender suffixes without breaking other commas", () => {
    assert.deepStrictEqual(members.parseMemberLine("Andi, L"), {
        name: "Andi",
        gender: "male",
        hasGenderSuffix: true
    });
    assert.deepStrictEqual(members.parseMemberLine("  Siti   Rahma , p "), {
        name: "Siti Rahma",
        gender: "female",
        hasGenderSuffix: true
    });
    assert.deepStrictEqual(members.parseMemberLine("Budi, Laki-laki"), {
        name: "Budi",
        gender: "male",
        hasGenderSuffix: true
    });
    assert.deepStrictEqual(members.parseMemberLine("Citra, LAKI LAKI"), {
        name: "Citra",
        gender: "male",
        hasGenderSuffix: true
    });
    assert.deepStrictEqual(members.parseMemberLine("Dewi, Perempuan"), {
        name: "Dewi",
        gender: "female",
        hasGenderSuffix: true
    });
    assert.deepStrictEqual(members.parseMemberLine("Budi, S.Pd"), {
        name: "Budi, S.Pd",
        gender: "",
        hasGenderSuffix: false
    });
    assert.deepStrictEqual(members.parseMemberLine("Budi, S.Pd, L"), {
        name: "Budi, S.Pd",
        gender: "male",
        hasGenderSuffix: true
    });
    assert.deepStrictEqual(members.parseMemberLine("Andi, X"), {
        name: "Andi, X",
        gender: "",
        hasGenderSuffix: false
    });
    assert.deepStrictEqual(members.parseMemberLine("Andi"), {
        name: "Andi",
        gender: "",
        hasGenderSuffix: false
    });
    assert.deepStrictEqual(members.parseMemberLine("   "), {
        name: "",
        gender: "",
        hasGenderSuffix: false
    });
});

test("bulk input previews duplicates without suffixes and uses the dropdown only for bare names", () => {
    const existing = [{ name: "Andi", gender: "male" }];
    const analysis = members.analyze(
        "Andi, L\nBudi, P\nBUDI, Laki-laki\nSiti, S.Pd\nSiti, S.Pd, P\nBudi, S.Kom",
        existing
    );

    assert.strictEqual(analysis.detected, 6);
    assert.deepStrictEqual(analysis.newNames, ["Budi", "Siti, S.Pd", "Budi, S.Kom"]);
    assert.deepStrictEqual(analysis.newEntries, [
        { name: "Budi", gender: "female" },
        { name: "Siti, S.Pd", gender: "" },
        { name: "Budi, S.Kom", gender: "" }
    ]);
    assert.deepStrictEqual(analysis.duplicates, [
        { name: "Andi", reason: "existing" },
        { name: "BUDI", reason: "input" },
        { name: "Siti, S.Pd", reason: "input" }
    ]);

    const added = members.addMembers([], "Andi, L\nBudi\nCitra, Perempuan\nDewi, S.Pd", "female");
    assert.deepStrictEqual(added.members, [
        { name: "Andi", gender: "male" },
        { name: "Budi", gender: "female" },
        { name: "Citra", gender: "female" },
        { name: "Dewi, S.Pd", gender: "female" }
    ]);
    assert.deepStrictEqual(added.newNames, ["Andi", "Budi", "Citra", "Dewi, S.Pd"]);

    const duplicateAttempt = members.addMembers(
        added.members,
        "andi, p\nBudi, Laki-laki\nEka, L",
        "female"
    );
    assert.deepStrictEqual(duplicateAttempt.newNames, ["Eka"]);
    assert.deepStrictEqual(duplicateAttempt.duplicates.map((entry) => entry.name), ["andi", "Budi"]);
    assert.strictEqual(duplicateAttempt.members.length, 5);
    assert.deepStrictEqual(duplicateAttempt.members[4], { name: "Eka", gender: "male" });
});

test("validateMaxPerGroup and groupCountForMaxPerGroup enforce bounds and ceiling counts", () => {
    assert.deepStrictEqual(grouping.validateMaxPerGroup("4", 10), { ok: true, value: 4, message: "" });
    assert.deepStrictEqual(grouping.validateMaxPerGroup("-0", 10).ok, false);
    assert.strictEqual(grouping.groupCountForMaxPerGroup(10, 3), 4);
    assert.strictEqual(grouping.groupCountForMaxPerGroup(9, 3), 3);
    assert.strictEqual(grouping.groupCountForMaxPerGroup(10, 5), 2);
    assert.strictEqual(grouping.groupCountForMaxPerGroup(1, 5), 1);
    assert.strictEqual(grouping.groupCountForMaxPerGroup(12, 4), 3);
    assert.strictEqual(grouping.groupCountForMaxPerGroup(0, 3), null);
    assert.strictEqual(grouping.groupCountForMaxPerGroup(5, 0), null);
    assert.strictEqual(grouping.groupCountForMaxPerGroup(5, -1), null);
    assert.strictEqual(grouping.groupCountForMaxPerGroup(5, 2.5), null);
    assert.strictEqual(grouping.groupCountForMaxPerGroup(NaN, 2), null);

    [
        ["", 5, /tidak boleh kosong/],
        ["   ", 5, /tidak boleh kosong/],
        ["0", 5, /minimal 1/],
        ["-2", 5, /minimal 1/],
        ["2.5", 5, /angka bulat/],
        ["abc", 5, /angka bulat/],
        ["999999999999999999999", 5, /tidak valid/],
        ["3", 0, /masih kosong/]
    ].forEach(([value, memberCount, pattern]) => {
        const result = grouping.validateMaxPerGroup(value, memberCount);
        assert.strictEqual(result.ok, false, `expected ${value} to be rejected`);
        assert.match(result.message, pattern);
    });
});

test("per-group mode derives groups whose sizes differ by at most one and respect the maximum", () => {
    for (let count = 1; count <= 15; count += 1) {
        const roster = Array.from({ length: count }, (_, index) => ({
            name: `Anggota ${index + 1}`,
            gender: ""
        }));
        for (let max = 1; max <= 8; max += 1) {
            const groupCount = grouping.groupCountForMaxPerGroup(count, max);
            assert.strictEqual(groupCount, Math.ceil(count / max));
            const groups = grouping.createGroups(roster, groupCount);
            assert.strictEqual(groups.length, groupCount);

            const sizes = groups.map((group) => group.members.length);
            assert.ok(Math.max(...sizes) <= max, `max ${max} exceeded for ${count} members`);
            assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
            assert.strictEqual(sizes.reduce((sum, size) => sum + size, 0), count);
            const names = groups.flatMap((group) => group.members.map((member) => member.name));
            assert.strictEqual(new Set(names).size, count);
        }
    }
});

test("history and storage keep group mode, max per group, and legacy defaults", () => {
    const roster = [
        { name: "Andi", gender: "" },
        { name: "Budi", gender: "" },
        { name: "Citra", gender: "" }
    ];
    const groups = grouping.createGroups(roster, 2);
    const session = history.createSession(
        roster,
        2,
        groups,
        new Date("2026-12-01T03:00:00.000Z"),
        { rules: { together: [], separate: [] } },
        { groupMode: "perGroup", maxPerGroup: 2 }
    );
    assert.strictEqual(session.groupMode, "perGroup");
    assert.strictEqual(session.maxPerGroup, 2);

    const updated = history.upsert([session], session.id, {
        members: roster,
        groupCount: 2,
        groupMode: "count",
        maxPerGroup: 4,
        groups,
        options: { rules: { together: [], separate: [] } }
    });
    assert.strictEqual(updated.updated, true);
    assert.strictEqual(updated.session.groupMode, "count");
    assert.strictEqual(updated.session.maxPerGroup, 4);

    const preserved = history.upsert(updated.history, session.id, {
        members: roster,
        groupCount: 2,
        groups,
        options: { rules: { together: [], separate: [] } }
    });
    assert.strictEqual(preserved.updated, true);
    assert.strictEqual(preserved.session.groupMode, "count");
    assert.strictEqual(preserved.session.maxPerGroup, 4);

    const plain = history.createSession(roster, 2, groups);
    assert.strictEqual(plain.groupMode, "count");
    assert.strictEqual(plain.maxPerGroup, 5);

    const validated = storage.validate({
        version: 2,
        members: [
            { name: "Andi", gender: "" },
            { name: "Budi", gender: "", absent: true },
            { name: "Citra", gender: "" },
            { name: "Dewi", gender: "" },
            { name: "Eka", gender: "" },
            { name: "Fajar", gender: "" }
        ],
        groupCount: 9,
        groupMode: "perGroup",
        maxPerGroup: 2,
        history: [{
            id: "s1",
            name: "Sesi Mode",
            createdAt: "2026-12-01T03:00:00.000Z",
            members: roster,
            groupCount: 2,
            groupMode: "perGroup",
            maxPerGroup: 3,
            groups,
            options: { rules: { together: [], separate: [] } }
        }],
        activeSessionId: "s1"
    });
    assert.strictEqual(validated.groupMode, "perGroup");
    assert.strictEqual(validated.maxPerGroup, 2);
    assert.strictEqual(validated.groupCount, 3);
    assert.strictEqual(validated.history[0].groupMode, "perGroup");
    assert.strictEqual(validated.history[0].maxPerGroup, 3);

    const fallback = storage.validate({
        version: 2,
        members: ["Andi", "Budi"],
        groupCount: 2,
        groupMode: "unknown",
        maxPerGroup: 0
    });
    assert.strictEqual(fallback.groupMode, "count");
    assert.strictEqual(fallback.maxPerGroup, 5);

    const legacy = storage.validate({
        version: 1,
        members: ["Andi", "Budi"],
        groupCount: 1,
        groups: [{ id: "g1", name: "Satu", members: ["Andi", "Budi"] }]
    });
    assert.strictEqual(legacy.groupMode, "count");
    assert.strictEqual(legacy.maxPerGroup, 5);
    assert.deepStrictEqual(legacy.savedClasses, []);
    const roundTrip = storage.parseImport(storage.serialize(validated));
    assert.strictEqual(roundTrip.ok, true);
    assert.strictEqual(roundTrip.data.groupMode, "perGroup");
    assert.strictEqual(roundTrip.data.maxPerGroup, 2);
    assert.strictEqual(roundTrip.data.history[0].maxPerGroup, 3);
});

test("custom topics normalize, assign, and fall back to built-in topics", () => {
    assert.deepStrictEqual(
        grouping.normalizeTopics("  Tema A \r\n\n Tema   B \n Tema A "),
        ["Tema A", "Tema B", "Tema A"]
    );
    assert.deepStrictEqual(grouping.normalizeTopics([" Tema  A ", 7, "", "Tema B"]), ["Tema A", "Tema B"]);
    assert.deepStrictEqual(grouping.normalizeTopics(null), []);

    const roster = ["Andi", "Budi", "Citra", "Dewi", "Eka"];
    const withCustom = grouping.createGroups(roster, 2, {
        topics: true,
        customTopics: ["Tema X", "Tema Y"]
    });
    assert.deepStrictEqual(
        new Set(withCustom.map((group) => group.topic)),
        new Set(["Tema X", "Tema Y"])
    );

    const custom = ["Satu", "Dua"];
    const groups = Array.from({ length: 6 }, (_, index) => ({
        id: `g${index + 1}`,
        name: `Kelompok ${index + 1}`,
        members: [{ name: `Anggota ${index + 1}` }]
    }));
    const assigned = grouping.assignTopics(groups, custom);
    assigned.forEach((group) => assert.ok(custom.includes(group.topic)));
    for (let index = 1; index < assigned.length; index += 1) {
        assert.notStrictEqual(assigned[index].topic, assigned[index - 1].topic);
    }
    assert.deepStrictEqual(custom, ["Satu", "Dua"]);

    const fallback = grouping.assignTopics(groups.slice(0, 4), ["", "  "]);
    fallback.forEach((group) => assert.ok(grouping.TASK_TOPICS.includes(group.topic)));

    const normalized = grouping.normalizeOptions({
        topics: true,
        customTopics: [" Tema  A ", "", "Tema B"],
        rules: { together: [], separate: [] }
    }, roster);
    assert.deepStrictEqual(normalized.customTopics, ["Tema A", "Tema B"]);

    const noCustom = grouping.normalizeOptions({
        topics: true,
        customTopics: [" ", ""],
        rules: { together: [], separate: [] }
    }, roster);
    assert.strictEqual(Object.prototype.hasOwnProperty.call(noCustom, "customTopics"), false);
});

test("custom topics persist through history, storage, and JSON backups", () => {
    const roster = ["Andi", "Budi", "Citra"];
    const options = {
        avoidRepeatedPairs: false,
        leaders: false,
        topics: true,
        customTopics: ["Tema A", "Tema B"],
        rules: { together: [], separate: [] }
    };
    const groups = grouping.createGroups(roster, 2, {
        topics: true,
        customTopics: options.customTopics
    });
    const session = history.createSession(
        roster,
        2,
        groups,
        new Date("2026-12-01T04:00:00.000Z"),
        options
    );
    assert.deepStrictEqual(session.options.customTopics, ["Tema A", "Tema B"]);

    options.customTopics.push("Tema C");
    assert.deepStrictEqual(session.options.customTopics, ["Tema A", "Tema B"]);

    const validated = storage.validate({
        version: 2,
        members: roster,
        groupCount: 2,
        groups,
        history: [session],
        activeSessionId: session.id,
        options: {
            ...session.options,
            customTopics: [" Tema A ", "", "Tema   B"]
        },
        settings: { theme: "dark" }
    });
    assert.deepStrictEqual(validated.options.customTopics, ["Tema A", "Tema B"]);
    assert.deepStrictEqual(validated.history[0].options.customTopics, ["Tema A", "Tema B"]);

    const serialized = storage.serialize(validated);
    const imported = storage.parseImport(serialized);
    assert.strictEqual(imported.ok, true);
    assert.deepStrictEqual(imported.data.options.customTopics, ["Tema A", "Tema B"]);
    assert.deepStrictEqual(imported.data.history[0].options.customTopics, ["Tema A", "Tema B"]);

    const legacy = storage.validate({ version: 1, members: roster, groupCount: 2 });
    assert.strictEqual(Object.prototype.hasOwnProperty.call(legacy.options, "customTopics"), false);
});

test("classes save, update, remove, and find saved class rosters", () => {
    const roster = [
        { name: "Andi", gender: "male" },
        { name: "Budi", gender: "female", absent: true }
    ];
    const first = classes.save([], "  X IPA 1  ", roster);
    assert.strictEqual(first.ok, true);
    assert.strictEqual(first.savedClasses.length, 1);
    assert.strictEqual(first.savedClass.name, "X IPA 1");
    assert.match(first.savedClass.id, /^class-/);
    assert.strictEqual(first.savedClass.createdAt, first.savedClass.updatedAt);
    assert.ok(!Number.isNaN(Date.parse(first.savedClass.createdAt)));
    assert.deepStrictEqual(first.savedClass.members, [
        { name: "Andi", gender: "male" },
        { name: "Budi", gender: "female", absent: true }
    ]);

    roster[0].name = "Diubah";
    assert.strictEqual(first.savedClass.members[0].name, "Andi");

    const emptyName = classes.save(first.savedClasses, "   ", roster);
    assert.strictEqual(emptyName.ok, false);
    assert.match(emptyName.message, /tidak boleh kosong/);
    assert.strictEqual(emptyName.savedClasses, first.savedClasses);

    const emptyRoster = classes.save(first.savedClasses, "X IPA 2", []);
    assert.strictEqual(emptyRoster.ok, false);
    assert.match(emptyRoster.message, /masih kosong/);

    const duplicate = classes.save(first.savedClasses, "x ipa 1", roster);
    assert.strictEqual(duplicate.ok, false);
    assert.match(duplicate.message, /sudah ada/);
    assert.strictEqual(duplicate.savedClasses, first.savedClasses);

    const second = classes.save(first.savedClasses, "XI IPS 2", roster);
    assert.strictEqual(second.ok, true);
    assert.strictEqual(second.savedClasses.length, 2);
    assert.strictEqual(first.savedClasses.length, 1);
    assert.strictEqual(second.savedClasses[0].name, "XI IPS 2");
    assert.strictEqual(second.savedClasses[1].name, "X IPA 1");

    const originalEntry = first.savedClass;
    const updated = classes.save(
        second.savedClasses,
        "X IPA 1 Baru",
        [{ name: "Citra", gender: "female" }],
        originalEntry.id
    );
    assert.strictEqual(updated.ok, true);
    assert.strictEqual(updated.savedClasses.length, 2);
    assert.strictEqual(updated.savedClass.id, originalEntry.id);
    assert.strictEqual(updated.savedClass.name, "X IPA 1 Baru");
    assert.strictEqual(updated.savedClass.createdAt, originalEntry.createdAt);
    assert.deepStrictEqual(updated.savedClass.members, [{ name: "Citra", gender: "female" }]);
    assert.strictEqual(originalEntry.name, "X IPA 1");
    assert.strictEqual(originalEntry.members[0].name, "Andi");

    assert.strictEqual(classes.find(second.savedClasses, originalEntry.id).name, "X IPA 1");
    assert.strictEqual(classes.find(second.savedClasses, "missing"), null);
    assert.strictEqual(classes.find(null, originalEntry.id), null);

    const removed = classes.remove(updated.savedClasses, originalEntry.id);
    assert.strictEqual(removed.length, 1);
    assert.strictEqual(removed[0].name, "XI IPS 2");
    assert.strictEqual(updated.savedClasses.length, 2);
    assert.strictEqual(classes.find(removed, originalEntry.id), null);
    assert.deepStrictEqual(classes.remove(null, "x"), []);
});

test("storage normalizes, validates, and round-trips saved classes", () => {
    const classesData = storage.normalizeSavedClasses([
        {
            id: "c1",
            name: "  X IPA 1 ",
            createdAt: "2026-11-17T03:30:00.000Z",
            members: ["Andi", { name: "Budi", gender: "male", absent: true }]
        },
        {
            id: "c1",
            name: "X IPA 2",
            members: [{ name: "Citra", gender: "female", absent: true }, "Citra"]
        },
        { id: "c3", name: "", members: ["Dewi"] },
        { id: "c4", name: "Kosong", members: [] },
        "invalid"
    ]);

    assert.strictEqual(classesData.length, 2);
    assert.strictEqual(classesData[0].name, "X IPA 1");
    assert.strictEqual(classesData[0].updatedAt, "2026-11-17T03:30:00.000Z");
    assert.deepStrictEqual(classesData[0].members, [
        { name: "Andi", gender: "" },
        { name: "Budi", gender: "male", absent: true }
    ]);
    assert.strictEqual(classesData[1].id, "c1-2");
    assert.strictEqual(classesData[1].name, "X IPA 2");
    assert.deepStrictEqual(classesData[1].members, [
        { name: "Citra", gender: "female", absent: true }
    ]);
    assert.ok(!Number.isNaN(Date.parse(classesData[1].createdAt)));
    assert.strictEqual(classesData[1].updatedAt, classesData[1].createdAt);

    const validated = storage.validate({
        version: 2,
        members: ["Andi", "Budi"],
        groupCount: 1,
        savedClasses: [
            {
                id: "class-a",
                name: "Kelas A",
                createdAt: "2026-12-01T05:00:00.000Z",
                members: ["Andi", { name: "Budi", gender: "male", absent: true }]
            }
        ]
    });
    assert.strictEqual(validated.savedClasses.length, 1);
    assert.strictEqual(validated.savedClasses[0].name, "Kelas A");
    assert.deepStrictEqual(validated.savedClasses[0].members, [
        { name: "Andi", gender: "" },
        { name: "Budi", gender: "male", absent: true }
    ]);

    const imported = storage.parseImport(storage.serialize(validated));
    assert.strictEqual(imported.ok, true);
    assert.deepStrictEqual(imported.data.savedClasses, validated.savedClasses);

    const legacy = storage.validate({ version: 1, members: ["Andi"], groupCount: 1 });
    assert.deepStrictEqual(legacy.savedClasses, []);
    assert.deepStrictEqual(storage.createDefault().savedClasses, []);

    assert.match(
        storage.parseImport(JSON.stringify({ version: 2, members: ["Andi"], savedClasses: {} })).error,
        /daftar kelas tersimpan/
    );
    assert.match(
        storage.parseImport(JSON.stringify({
            version: 2,
            members: ["Andi"],
            savedClasses: [{ name: "", members: [] }]
        })).error,
        /Daftar kelas tersimpan.*tidak valid/
    );
});

test("V2.5 HTML, app wiring, print footer, and offline cache expose the new features", () => {
    const root = path.join(__dirname, "..");
    const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
    assert.match(index, /id="groupModeSelect"[\s\S]*?value="count"[\s\S]*?value="perGroup"/);
    assert.match(index, /id="customTopicsInput"/);
    assert.match(index, /id="savedClassForm"[\s\S]*?id="savedClassNameInput"[\s\S]*?id="saveClassBtn"/);
    assert.match(index, /id="savedClassesList"/);
    assert.match(index, /id="savedClassesStatus"[^>]*aria-live="polite"/);
    assert.match(index, /<script src="js\/classes\.js"><\/script>\s*<script src="js\/export\.js"><\/script>\s*<script src="js\/app\.js"><\/script>/);
    assert.match(index, /DeTim <span>V2\.5<\/span>/);

    const printScript = fs.readFileSync(path.join(root, "js", "export.js"), "utf8");
    assert.match(printScript, /dari DeTim V2\.5/);

    const serviceWorker = fs.readFileSync(path.join(root, "sw.js"), "utf8");
    assert.match(serviceWorker, /const CACHE_NAME = "detim-offline-v5"/);

    const app = fs.readFileSync(path.join(root, "js", "app.js"), "utf8");
    assert.match(app, /label: "Urungkan"/);
    assert.match(app, /historyTools\.createGenerationSnapshot\(source\)/);
    assert.match(app, /createPreviousGenerationSnapshot\(\)/);
    assert.match(app, /resultRevision !== revision/);
    assert.match(app, /classesTools\.save/);
    assert.match(app, /classesTools\.remove/);
    assert.match(app, /Reset sesi saat ini\?[\s\S]*?daftar kelas tersimpan/);
    assert.match(app, /Hapus semua data DeTim\?[\s\S]*?daftar kelas tersimpan/);
});

test("HTML exposes Tahap 3 controls inside the expected panels", () => {
    const root = path.join(__dirname, "..");
    const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
    const advancedMatch = index.match(/<details class="advanced-options" id="advancedOptions">([\s\S]*?)<\/details>/);
    assert.ok(advancedMatch);
    assert.match(advancedMatch[1], /id="avoidPairsOption"/);
    assert.match(advancedMatch[1], /id="leaderOption"/);
    assert.match(advancedMatch[1], /id="topicOption"/);
    assert.match(index, /id="resultActions"[\s\S]*?id="regenerateBtn"[\s\S]*?id="presentBtn"[\s\S]*?id="copyAllBtn"/);
    assert.match(index, /id="kelola"[\s\S]*?id="resetSessionBtn"[\s\S]*?id="exportJsonBtn"[\s\S]*?id="importJsonBtn"[\s\S]*?id="deleteAllBtn"[\s\S]*?id="importJsonInput"/);
    assert.match(index, /<dialog[^>]*id="presentationDialog"[\s\S]*?id="presentationNextBtn"/);
    assert.match(index, /id="confettiLayer"/);
});

test("PWA manifest and service worker cover the offline app shell", () => {
    const root = path.join(__dirname, "..");
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
    assert.strictEqual(manifest.start_url, "./index.html");
    assert.strictEqual(manifest.scope, "./");
    assert.strictEqual(manifest.display, "standalone");
    manifest.icons.forEach((icon) => {
        assert.ok(fs.existsSync(path.join(root, icon.src)), `missing PWA icon ${icon.src}`);
    });
    ["192x192", "512x512"].forEach((size) => {
        assert.ok(manifest.icons.some((icon) => icon.sizes === size && icon.purpose === "any"));
        assert.ok(manifest.icons.some((icon) => icon.sizes === size && icon.purpose === "maskable"));
    });

    const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
    assert.match(sw, /self\.addEventListener\("install"/);
    assert.match(sw, /self\.addEventListener\("activate"/);
    assert.match(sw, /self\.addEventListener\("fetch"/);
    const precached = [...sw.matchAll(/"\.\/([^"]+)"/g)].map((match) => match[1]);
    [
        "index.html",
        "css/fonts.css",
        "css/style.css",
        "css/components.css",
        "css/responsive.css",
        "js/storage.js",
        "js/grouping.js",
        "js/members.js",
        "js/history.js",
        "js/classes.js",
        "js/export.js",
        "js/app.js",
        "manifest.webmanifest"
    ].forEach((file) => {
        assert.ok(precached.includes(file), `service worker does not precache ${file}`);
    });
    [...new Set(precached)].forEach((file) => {
        assert.ok(fs.existsSync(path.join(root, file)), `precached file does not exist: ${file}`);
    });

    const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
    assert.match(index, /<link rel="manifest" href="manifest\.webmanifest">/);
    const app = fs.readFileSync(path.join(root, "js", "app.js"), "utf8");
    assert.match(app, /navigator\.serviceWorker\.register\("\.\/sw\.js"\)/);
    assert.match(app, /protocol !== "http:" && protocol !== "https:"/);
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
