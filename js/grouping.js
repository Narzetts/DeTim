(function () {
    "use strict";

    const TASK_TOPICS = Object.freeze([
        "Teknologi ramah lingkungan",
        "Pendidikan di era digital",
        "Kesehatan mental remaja",
        "Kewirausahaan kreatif",
        "Pelestarian budaya daerah",
        "Keamanan data pribadi",
        "Gaya hidup sehat",
        "Perubahan iklim dan lingkungan",
        "Literasi keuangan",
        "Pariwisata lokal",
        "Seni dan kreativitas",
        "Solidaritas sosial",
        "Inovasi pangan lokal",
        "Transportasi berkelanjutan",
        "Pencegahan perundungan",
        "Kebersihan lingkungan sekolah",
        "Energi terbarukan",
        "Pengaruh media sosial",
        "Kemandirian belajar",
        "Kolaborasi dalam tim"
    ]);

    function shuffleArray(array) {
        const result = [...array];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }

        return result;
    }

    function memberName(member) {
        if (typeof member === "string") return member;
        return member && typeof member.name === "string" ? member.name : "";
    }

    function memberGender(member) {
        if (!member || typeof member !== "object") return "";
        return member.gender === "male" || member.gender === "female" ? member.gender : "";
    }

    function chooseGroup(groups, sizes, gender) {
        let bestGenderCount = Infinity;
        let bestTotal = Infinity;
        let candidates = [];

        groups.forEach((group, index) => {
            if (group.members.length >= sizes[index]) return;

            const genderCount = group.members.reduce((total, member) => (
                total + (memberGender(member) === gender ? 1 : 0)
            ), 0);
            const total = group.members.length;

            if (genderCount < bestGenderCount || (genderCount === bestGenderCount && total < bestTotal)) {
                bestGenderCount = genderCount;
                bestTotal = total;
                candidates = [index];
            } else if (genderCount === bestGenderCount && total === bestTotal) {
                candidates.push(index);
            }
        });

        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    function defaultBalancedGroups(members, groupCount) {
        const shuffled = shuffleArray(members);
        const baseSize = Math.floor(members.length / groupCount);
        const extra = members.length % groupCount;
        const sizes = Array.from({ length: groupCount }, (_, index) => baseSize + (index < extra ? 1 : 0));
        const groups = Array.from({ length: groupCount }, (_, index) => ({
            id: `group-${index + 1}`,
            name: `Kelompok ${index + 1}`,
            members: []
        }));

        const buckets = { male: [], female: [], "": [] };
        shuffled.forEach((member) => {
            buckets[memberGender(member)].push(member);
        });

        ["male", "female", ""].forEach((gender) => {
            buckets[gender].forEach((member) => {
                const index = chooseGroup(groups, sizes, gender);
                groups[index].members.push(member);
            });
        });

        return groups;
    }

    function createGroups(members, groupCount, options) {
        if (!Array.isArray(members) || members.length === 0) {
            throw new Error("Daftar anggota masih kosong.");
        }

        if (!Number.isInteger(groupCount) || groupCount < 1 || groupCount > members.length) {
            throw new Error("Jumlah kelompok tidak valid.");
        }

        const uniqueNames = new Set(members.map((member) => memberName(member).toLowerCase()));
        if (uniqueNames.size !== members.length) {
            throw new Error("Daftar anggota mengandung nama ganda.");
        }

        const settings = options && typeof options === "object" ? options : {};
        const rawRules = settings.rules && typeof settings.rules === "object" ? settings.rules : {};
        const contradiction = findRuleContradictions(rawRules, members);
        if (contradiction) throw new Error(contradiction);

        const rules = normalizeRules(rawRules, members);
        const avoidRepeatedPairs = settings.avoidRepeatedPairs === true;
        const hasPairHistory = avoidRepeatedPairs && hasPairHistoryCounts(settings.pairCounts);
        const needsSearch = hasPairHistory || rules.together.length > 0 || rules.separate.length > 0;

        let groups = needsSearch
            ? createConstrainedGroups(members, groupCount, rules, avoidRepeatedPairs, settings.pairCounts)
            : defaultBalancedGroups(members, groupCount);

        if (settings.leaders === true) groups = assignLeaders(groups);
        if (settings.topics === true) groups = assignTopics(groups, settings.customTopics);

        return groups;
    }

    function getPairCount(pairCounts, key) {
        if (!pairCounts) return 0;
        if (pairCounts instanceof Map) return pairCounts.get(key) || 0;
        if (typeof pairCounts === "object") return pairCounts[key] || 0;
        return 0;
    }

    function hasPairHistoryCounts(pairCounts) {
        if (!pairCounts) return false;
        if (pairCounts instanceof Map) {
            for (const count of pairCounts.values()) {
                if (Number(count) > 0) return true;
            }
            return false;
        }
        if (typeof pairCounts === "object") {
            return Object.keys(pairCounts).some((key) => Number(pairCounts[key]) > 0);
        }
        return false;
    }

    function buildUnits(members, rules, keyIndex) {
        const n = members.length;
        const parent = Array.from({ length: n }, (_, index) => index);
        const find = (value) => {
            let root = value;
            while (parent[root] !== root) root = parent[root];
            let current = value;
            while (parent[current] !== root) {
                const next = parent[current];
                parent[current] = root;
                current = next;
            }
            return root;
        };
        const union = (a, b) => {
            const rootA = find(a);
            const rootB = find(b);
            if (rootA !== rootB) parent[rootB] = rootA;
        };

        rules.together.forEach(([a, b]) => {
            const ia = keyIndex.get(nameKey(a));
            const ib = keyIndex.get(nameKey(b));
            if (ia !== undefined && ib !== undefined) union(ia, ib);
        });

        const grouped = new Map();
        for (let index = 0; index < n; index += 1) {
            const root = find(index);
            if (!grouped.has(root)) grouped.set(root, []);
            grouped.get(root).push(index);
        }

        const units = [...grouped.values()].map((indices) => ({ members: indices, size: indices.length }));
        const unitOfMember = new Array(n).fill(-1);
        units.forEach((unit, unitIndex) => {
            unit.members.forEach((memberIndex) => {
                unitOfMember[memberIndex] = unitIndex;
            });
        });

        return { units, unitOfMember };
    }

    function buildUnitConflicts(units, unitOfMember, rules, keyIndex) {
        const conflicts = Array.from({ length: units.length }, () => new Uint8Array(units.length));

        rules.separate.forEach(([a, b]) => {
            const ia = keyIndex.get(nameKey(a));
            const ib = keyIndex.get(nameKey(b));
            if (ia === undefined || ib === undefined) return;

            const unitA = unitOfMember[ia];
            const unitB = unitOfMember[ib];
            if (unitA < 0 || unitB < 0 || unitA === unitB) return;

            conflicts[unitA][unitB] = 1;
            conflicts[unitB][unitA] = 1;
        });

        return conflicts;
    }

    function packUnitsRandom(units, sizes, conflicts, maxNodes) {
        const totalUnits = units.length;
        const remaining = sizes.slice();
        const groupUnits = sizes.map(() => []);
        const unitGroup = new Array(totalUnits).fill(-1);
        const nodeLimit = maxNodes || 80000;
        let nodes = 0;
        let aborted = false;

        const compatible = (unitIndex, groupIndex) => {
            const placed = groupUnits[groupIndex];
            for (let index = 0; index < placed.length; index += 1) {
                if (conflicts[unitIndex][placed[index]]) return false;
            }
            return true;
        };

        const place = (assigned) => {
            if (assigned === totalUnits) return true;
            if (nodes >= nodeLimit) {
                aborted = true;
                return false;
            }
            nodes += 1;

            let bestFeasible = Infinity;
            let bestSize = -1;
            let candidates = [];

            for (let unitIndex = 0; unitIndex < totalUnits; unitIndex += 1) {
                if (unitGroup[unitIndex] !== -1) continue;

                const size = units[unitIndex].size;
                let feasible = 0;
                for (let groupIndex = 0; groupIndex < sizes.length; groupIndex += 1) {
                    if (remaining[groupIndex] >= size && compatible(unitIndex, groupIndex)) feasible += 1;
                }
                if (feasible === 0) return false;

                if (feasible < bestFeasible || (feasible === bestFeasible && size > bestSize)) {
                    bestFeasible = feasible;
                    bestSize = size;
                    candidates = [unitIndex];
                } else if (feasible === bestFeasible && size === bestSize) {
                    candidates.push(unitIndex);
                }
            }

            const unitIndex = candidates[Math.floor(Math.random() * candidates.length)];
            const size = units[unitIndex].size;
            const options = [];
            for (let groupIndex = 0; groupIndex < sizes.length; groupIndex += 1) {
                if (remaining[groupIndex] >= size && compatible(unitIndex, groupIndex)) options.push(groupIndex);
            }
            for (let i = options.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                [options[i], options[j]] = [options[j], options[i]];
            }

            for (const groupIndex of options) {
                remaining[groupIndex] -= size;
                groupUnits[groupIndex].push(unitIndex);
                unitGroup[unitIndex] = groupIndex;

                if (place(assigned + 1)) return true;

                unitGroup[unitIndex] = -1;
                groupUnits[groupIndex].pop();
                remaining[groupIndex] += size;
                if (aborted) return false;
            }

            return false;
        };

        const ok = place(0);
        return { ok, aborted, groupUnits, unitGroup };
    }

    function createRandomPacking(units, sizes, conflicts, hasConflicts) {
        const allSingletons = units.every((unit) => unit.size === 1);

        if (allSingletons && !hasConflicts) {
            const order = shuffleArray(Array.from({ length: units.length }, (_, index) => index));
            const groupUnits = sizes.map(() => []);
            const unitGroup = new Array(units.length).fill(-1);
            let cursor = 0;

            sizes.forEach((size, groupIndex) => {
                for (let slot = 0; slot < size; slot += 1) {
                    const unitIndex = order[cursor];
                    cursor += 1;
                    groupUnits[groupIndex].push(unitIndex);
                    unitGroup[unitIndex] = groupIndex;
                }
            });

            return { ok: true, aborted: false, groupUnits, unitGroup };
        }

        return packUnitsRandom(units, sizes, conflicts);
    }

    function compareScore(a, b) {
        for (let index = 0; index < 3; index += 1) {
            if (a[index] !== b[index]) return a[index] - b[index];
        }
        const diff = a[3] - b[3];
        return Math.abs(diff) < 1e-9 ? 0 : diff;
    }

    function optimizePacking(packing, units, pairSep, pairRep, pairOcc, unitMale, unitFemale, targetMale, targetFemale, maxIterations) {
        const totalUnits = units.length;
        const { groupUnits, unitGroup } = packing;
        const groupMale = groupUnits.map((list) => list.reduce((sum, unitIndex) => sum + unitMale[unitIndex], 0));
        const groupFemale = groupUnits.map((list) => list.reduce((sum, unitIndex) => sum + unitFemale[unitIndex], 0));
        const genderCost = (maleCount, femaleCount) => (
            (maleCount - targetMale) ** 2 + (femaleCount - targetFemale) ** 2
        );

        const swapDelta = (ui, uj) => {
            const groupA = unitGroup[ui];
            const groupB = unitGroup[uj];
            const membersUi = units[ui].members;
            const membersUj = units[uj].members;
            let deltaSep = 0;
            let deltaRep = 0;
            let deltaOcc = 0;

            for (const otherUnit of groupUnits[groupA]) {
                if (otherUnit === ui) continue;
                const others = units[otherUnit].members;
                for (const a of membersUi) {
                    for (const m of others) {
                        deltaSep -= pairSep[a][m];
                        deltaRep -= pairRep[a][m];
                        deltaOcc -= pairOcc[a][m];
                    }
                }
                for (const b of membersUj) {
                    for (const m of others) {
                        deltaSep += pairSep[b][m];
                        deltaRep += pairRep[b][m];
                        deltaOcc += pairOcc[b][m];
                    }
                }
            }

            for (const otherUnit of groupUnits[groupB]) {
                if (otherUnit === uj) continue;
                const others = units[otherUnit].members;
                for (const b of membersUj) {
                    for (const m of others) {
                        deltaSep -= pairSep[b][m];
                        deltaRep -= pairRep[b][m];
                        deltaOcc -= pairOcc[b][m];
                    }
                }
                for (const a of membersUi) {
                    for (const m of others) {
                        deltaSep += pairSep[a][m];
                        deltaRep += pairRep[a][m];
                        deltaOcc += pairOcc[a][m];
                    }
                }
            }

            const newMaleA = groupMale[groupA] - unitMale[ui] + unitMale[uj];
            const newFemaleA = groupFemale[groupA] - unitFemale[ui] + unitFemale[uj];
            const newMaleB = groupMale[groupB] - unitMale[uj] + unitMale[ui];
            const newFemaleB = groupFemale[groupB] - unitFemale[uj] + unitFemale[ui];

            const deltaGender = genderCost(newMaleA, newFemaleA)
                + genderCost(newMaleB, newFemaleB)
                - genderCost(groupMale[groupA], groupFemale[groupA])
                - genderCost(groupMale[groupB], groupFemale[groupB]);

            return [deltaSep, deltaRep, deltaOcc, deltaGender];
        };

        for (let iteration = 0; iteration < maxIterations; iteration += 1) {
            let bestDelta = [0, 0, 0, 0];
            let bestPair = null;

            for (let ui = 0; ui < totalUnits; ui += 1) {
                for (let uj = ui + 1; uj < totalUnits; uj += 1) {
                    if (unitGroup[ui] === unitGroup[uj]) continue;
                    if (units[ui].size !== units[uj].size) continue;

                    const delta = swapDelta(ui, uj);
                    if (compareScore(delta, bestDelta) < 0) {
                        bestDelta = delta;
                        bestPair = [ui, uj];
                    }
                }
            }

            if (!bestPair) break;

            const [ui, uj] = bestPair;
            const groupA = unitGroup[ui];
            const groupB = unitGroup[uj];

            groupUnits[groupA][groupUnits[groupA].indexOf(ui)] = uj;
            groupUnits[groupB][groupUnits[groupB].indexOf(uj)] = ui;
            unitGroup[ui] = groupB;
            unitGroup[uj] = groupA;

            groupMale[groupA] += unitMale[uj] - unitMale[ui];
            groupFemale[groupA] += unitFemale[uj] - unitFemale[ui];
            groupMale[groupB] += unitMale[ui] - unitMale[uj];
            groupFemale[groupB] += unitFemale[ui] - unitFemale[uj];
        }
    }

    function scoreGroupUnits(groupUnits, units, pairSep, pairRep, pairOcc, unitMale, unitFemale, targetMale, targetFemale) {
        let sep = 0;
        let rep = 0;
        let occ = 0;
        let genderCost = 0;

        groupUnits.forEach((list) => {
            const indices = [];
            let maleCount = 0;
            let femaleCount = 0;

            list.forEach((unitIndex) => {
                indices.push(...units[unitIndex].members);
                maleCount += unitMale[unitIndex];
                femaleCount += unitFemale[unitIndex];
            });

            for (let i = 0; i < indices.length; i += 1) {
                for (let j = i + 1; j < indices.length; j += 1) {
                    const a = indices[i];
                    const b = indices[j];
                    sep += pairSep[a][b];
                    rep += pairRep[a][b];
                    occ += pairOcc[a][b];
                }
            }

            genderCost += (maleCount - targetMale) ** 2 + (femaleCount - targetFemale) ** 2;
        });

        return [sep, rep, occ, genderCost];
    }

    function ruleFailureMessage(rules, memberCount, sizes) {
        const groupCount = sizes.length;
        const minSize = Math.min(...sizes);
        const maxSize = Math.max(...sizes);
        const sizeText = minSize === maxSize
            ? `${minSize} anggota per kelompok`
            : `${minSize}\u2013${maxSize} anggota per kelompok`;
        const kinds = [];
        if (rules.together.length > 0) kinds.push("\"harus bersama\"");
        if (rules.separate.length > 0) kinds.push("\"jangan sekelompok\"");
        const label = kinds.length > 1 ? `${kinds[0]} dan ${kinds[1]}` : (kinds[0] || "pasangan");

        return `Aturan ${label} tidak dapat dipenuhi untuk ${memberCount} anggota yang hadir dengan ${groupCount} kelompok berukuran seimbang (${sizeText}). Ubah jumlah kelompok atau hapus aturan yang bertentangan.`;
    }

    function createConstrainedGroups(members, groupCount, rules, avoidRepeatedPairs, pairCounts) {
        const n = members.length;
        const baseSize = Math.floor(n / groupCount);
        const extra = n % groupCount;
        const sizes = Array.from({ length: groupCount }, (_, index) => baseSize + (index < extra ? 1 : 0));
        const keys = members.map((member) => nameKey(member));
        const keyIndex = new Map(keys.map((key, index) => [key, index]));
        const { units, unitOfMember } = buildUnits(members, rules, keyIndex);
        const maxSize = Math.max(...sizes);

        const oversized = units.find((unit) => unit.size > maxSize);
        if (oversized) {
            const names = oversized.members.map((index) => memberName(members[index])).join(", ");
            throw new Error(
                `Aturan "harus bersama" tidak dapat dipenuhi: ${names} (${oversized.size} anggota) melebihi kapasitas kelompok terbesar (${maxSize} anggota) untuk ${groupCount} kelompok. Ubah jumlah kelompok atau hapus aturan tersebut.`
            );
        }

        const conflicts = buildUnitConflicts(units, unitOfMember, rules, keyIndex);
        const hasConflicts = rules.separate.length > 0;
        const totalUnits = units.length;

        const separateKeys = new Set();
        rules.separate.forEach(([a, b]) => {
            const ia = keyIndex.get(nameKey(a));
            const ib = keyIndex.get(nameKey(b));
            if (ia !== undefined && ib !== undefined) separateKeys.add(pairKey(keys[ia], keys[ib]));
        });

        const pairSep = Array.from({ length: n }, () => new Uint8Array(n));
        const pairRep = Array.from({ length: n }, () => new Float64Array(n));
        const pairOcc = Array.from({ length: n }, () => new Float64Array(n));

        for (let i = 0; i < n; i += 1) {
            for (let j = i + 1; j < n; j += 1) {
                const key = pairKey(keys[i], keys[j]);
                if (separateKeys.has(key)) {
                    pairSep[i][j] = 1;
                    pairSep[j][i] = 1;
                }
                if (avoidRepeatedPairs) {
                    const count = getPairCount(pairCounts, key);
                    if (count > 0) {
                        pairRep[i][j] = 1;
                        pairRep[j][i] = 1;
                        pairOcc[i][j] = count;
                        pairOcc[j][i] = count;
                    }
                }
            }
        }

        const gender = members.map((member) => memberGender(member));
        let totalMale = 0;
        let totalFemale = 0;
        gender.forEach((value) => {
            if (value === "male") totalMale += 1;
            else if (value === "female") totalFemale += 1;
        });
        const targetMale = totalMale / groupCount;
        const targetFemale = totalFemale / groupCount;

        const unitMale = units.map((unit) => unit.members.filter((index) => gender[index] === "male").length);
        const unitFemale = units.map((unit) => unit.members.filter((index) => gender[index] === "female").length);

        const restarts = n <= 15 ? 14 : n <= 30 ? 10 : n <= 50 ? 6 : n <= 80 ? 4 : 2;
        const maxIterations = n <= 30 ? 80 : n <= 60 ? 60 : 40;
        let bestGroupUnits = null;
        let bestScore = null;

        for (let attempt = 0; attempt < restarts; attempt += 1) {
            const packing = createRandomPacking(units, sizes, conflicts, hasConflicts);
            if (!packing.ok) {
                if (!packing.aborted) {
                    throw new Error(ruleFailureMessage(rules, n, sizes));
                }
                continue;
            }

            optimizePacking(
                packing,
                units,
                pairSep,
                pairRep,
                pairOcc,
                unitMale,
                unitFemale,
                targetMale,
                targetFemale,
                maxIterations
            );

            const score = scoreGroupUnits(
                packing.groupUnits,
                units,
                pairSep,
                pairRep,
                pairOcc,
                unitMale,
                unitFemale,
                targetMale,
                targetFemale
            );

            if (!bestScore || compareScore(score, bestScore) < 0) {
                bestScore = score;
                bestGroupUnits = packing.groupUnits.map((list) => [...list]);
            }
        }

        if (!bestGroupUnits) {
            throw new Error(ruleFailureMessage(rules, n, sizes));
        }

        const groups = sizes.map((_, groupIndex) => ({
            id: `group-${groupIndex + 1}`,
            name: `Kelompok ${groupIndex + 1}`,
            members: bestGroupUnits[groupIndex]
                .flatMap((unitIndex) => units[unitIndex].members)
                .map((memberIndex) => members[memberIndex])
        }));

        const evaluation = evaluateRules(groups, members, rules);
        if (!evaluation.ok) {
            const first = evaluation.violations[0];
            const label = first.type === "together" ? "harus bersama" : "jangan sekelompok";
            const extra = evaluation.violations.length > 1 ? ` dan ${evaluation.violations.length - 1} aturan lain` : "";
            throw new Error(
                `Aturan "${label}" tidak dapat dipenuhi untuk ${first.a} dan ${first.b}${extra} dengan ${groupCount} kelompok berukuran seimbang. Ubah jumlah kelompok atau hapus aturan yang bertentangan.`
            );
        }

        return groups;
    }

    function moveMember(groups, fromGroupIndex, fromMemberIndex, toGroupIndex, toInsertIndex) {
        if (!Array.isArray(groups)) {
            return { ok: false, groups, changed: false, position: null, message: "Daftar kelompok tidak valid." };
        }

        const fromGroup = groups[fromGroupIndex];
        const toGroup = groups[toGroupIndex];

        if (!fromGroup || !toGroup || !Array.isArray(fromGroup.members) || !Array.isArray(toGroup.members)) {
            return { ok: false, groups, changed: false, position: null, message: "Kelompok tidak ditemukan." };
        }

        if (!Number.isInteger(fromMemberIndex) || fromMemberIndex < 0 || fromMemberIndex >= fromGroup.members.length) {
            return { ok: false, groups, changed: false, position: null, message: "Anggota tidak ditemukan." };
        }

        if (!Number.isInteger(toInsertIndex) || toInsertIndex < 0 || toInsertIndex > toGroup.members.length) {
            return { ok: false, groups, changed: false, position: null, message: "Posisi tujuan tidak valid." };
        }

        const sameGroup = fromGroupIndex === toGroupIndex;
        if (!sameGroup && fromGroup.members.length <= 1) {
            return {
                ok: false,
                groups,
                changed: false,
                position: null,
                message: "Setiap kelompok harus memiliki minimal satu anggota."
            };
        }

        let insertAt = toInsertIndex;

        if (sameGroup) {
            if (insertAt === fromMemberIndex || insertAt === fromMemberIndex + 1) {
                return { ok: true, groups, changed: false, position: null, message: "" };
            }
            if (insertAt > fromMemberIndex) insertAt -= 1;
        }

        const movedMember = fromGroup.members[fromMemberIndex];
        const nextGroups = groups.map((group, index) => {
            if (index === fromGroupIndex && index === toGroupIndex) {
                const members = [...group.members];
                members.splice(fromMemberIndex, 1);
                members.splice(insertAt, 0, movedMember);
                return { ...group, members };
            }

            if (index === fromGroupIndex) {
                return {
                    ...group,
                    members: group.members.filter((_, memberIndex) => memberIndex !== fromMemberIndex)
                };
            }

            if (index === toGroupIndex) {
                const members = [...group.members];
                members.splice(insertAt, 0, movedMember);
                return { ...group, members };
            }

            return group;
        });

        return {
            ok: true,
            groups: nextGroups,
            changed: true,
            position: { groupIndex: toGroupIndex, memberIndex: insertAt },
            message: ""
        };
    }

    function validateGroupCount(value, memberCount) {
        const text = String(value == null ? "" : value).trim();

        if (memberCount < 1) {
            return {
                ok: false,
                value: null,
                message: "Daftar anggota masih kosong. Tambahkan minimal satu nama."
            };
        }

        if (!text) {
            return {
                ok: false,
                value: null,
                message: "Jumlah kelompok tidak boleh kosong."
            };
        }

        if (!/^\d+$/.test(text)) {
            const message = /^-/.test(text)
                ? "Jumlah kelompok minimal 1."
                : "Jumlah kelompok harus berupa angka bulat.";
            return {
                ok: false,
                value: null,
                message
            };
        }

        const count = Number(text);
        if (!Number.isSafeInteger(count)) {
            return {
                ok: false,
                value: null,
                message: "Jumlah kelompok tidak valid."
            };
        }

        if (count < 1) {
            return {
                ok: false,
                value: count,
                message: "Jumlah kelompok minimal 1."
            };
        }

        if (count > memberCount) {
            return {
                ok: false,
                value: count,
                message: `Jumlah kelompok tidak boleh melebihi jumlah anggota (${memberCount}).`
            };
        }

        return { ok: true, value: count, message: "" };
    }

    function validateMaxPerGroup(value, memberCount) {
        const text = String(value == null ? "" : value).trim();

        if (memberCount < 1) {
            return {
                ok: false,
                value: null,
                message: "Daftar anggota masih kosong. Tambahkan minimal satu nama."
            };
        }

        if (!text) {
            return {
                ok: false,
                value: null,
                message: "Maksimal orang per kelompok tidak boleh kosong."
            };
        }

        if (!/^\d+$/.test(text)) {
            const message = /^-/.test(text)
                ? "Maksimal orang per kelompok minimal 1."
                : "Maksimal orang per kelompok harus berupa angka bulat.";
            return {
                ok: false,
                value: null,
                message
            };
        }

        const size = Number(text);
        if (!Number.isSafeInteger(size)) {
            return {
                ok: false,
                value: null,
                message: "Maksimal orang per kelompok tidak valid."
            };
        }

        if (size < 1) {
            return {
                ok: false,
                value: size,
                message: "Maksimal orang per kelompok minimal 1."
            };
        }

        return { ok: true, value: size, message: "" };
    }

    function groupCountForMaxPerGroup(memberCount, maxPerGroup) {
        if (!Number.isInteger(memberCount) || !Number.isInteger(maxPerGroup)) return null;
        if (memberCount < 1 || maxPerGroup < 1) return null;
        return Math.max(1, Math.ceil(memberCount / maxPerGroup));
    }

    function describeDistribution(memberCount, groupCount) {
        if (!Number.isInteger(memberCount) || !Number.isInteger(groupCount)) return null;
        if (memberCount < 1 || groupCount < 1 || groupCount > memberCount) return null;

        const min = Math.floor(memberCount / groupCount);
        const max = Math.ceil(memberCount / groupCount);
        const largeGroups = memberCount % groupCount;

        return { min, max, largeGroups, smallGroups: groupCount - largeGroups };
    }

    function nameKey(value) {
        const name = typeof value === "string" ? value : memberName(value);
        return name.replace(/\s+/g, " ").trim().toLowerCase();
    }

    function rosterNames(members) {
        const roster = new Map();
        if (!Array.isArray(members)) return roster;

        members.forEach((member) => {
            const name = memberName(member).replace(/\s+/g, " ").trim();
            if (!name) return;
            const key = name.toLowerCase();
            if (!roster.has(key)) roster.set(key, name);
        });

        return roster;
    }

    function pairKey(keyA, keyB) {
        return keyA <= keyB ? `${keyA}\u0000${keyB}` : `${keyB}\u0000${keyA}`;
    }

    function collectRulePairs(rules, members) {
        const roster = rosterNames(members);
        const raw = rules && typeof rules === "object" ? rules : {};
        const collect = (list) => {
            const pairs = [];
            if (!Array.isArray(list)) return pairs;

            list.forEach((entry) => {
                if (!Array.isArray(entry) || entry.length !== 2) return;
                const nameA = typeof entry[0] === "string" ? entry[0].replace(/\s+/g, " ").trim() : "";
                const nameB = typeof entry[1] === "string" ? entry[1].replace(/\s+/g, " ").trim() : "";
                const keyA = nameA.toLowerCase();
                const keyB = nameB.toLowerCase();
                if (!keyA || !keyB || keyA === keyB) return;
                if (!roster.has(keyA) || !roster.has(keyB)) return;

                const ordered = keyA <= keyB;
                pairs.push({
                    a: ordered ? roster.get(keyA) : roster.get(keyB),
                    b: ordered ? roster.get(keyB) : roster.get(keyA),
                    keyA: ordered ? keyA : keyB,
                    keyB: ordered ? keyB : keyA,
                    pair: pairKey(keyA, keyB)
                });
            });
            return pairs;
        };

        return { together: collect(raw.together), separate: collect(raw.separate) };
    }

    function normalizeRules(rules, members) {
        const collected = collectRulePairs(rules, members);
        const together = new Map();
        const separate = new Map();

        collected.together.forEach((entry) => {
            if (!together.has(entry.pair)) together.set(entry.pair, entry);
        });
        collected.separate.forEach((entry) => {
            if (!separate.has(entry.pair)) separate.set(entry.pair, entry);
        });

        const conflicts = [...together.keys()].filter((pair) => separate.has(pair));

        return {
            together: [...together.values()]
                .filter((entry) => !conflicts.includes(entry.pair))
                .map((entry) => [entry.a, entry.b]),
            separate: [...separate.values()]
                .filter((entry) => !conflicts.includes(entry.pair))
                .map((entry) => [entry.a, entry.b])
        };
    }

    function normalizeTopics(value) {
        const source = Array.isArray(value)
            ? value
            : typeof value === "string"
                ? value.split(/\r?\n/)
                : [];

        return source
            .map((entry) => (typeof entry === "string" ? entry.replace(/\s+/g, " ").trim() : ""))
            .filter(Boolean);
    }

    function defaultOptions() {
        return {
            avoidRepeatedPairs: false,
            leaders: false,
            topics: false,
            rules: { together: [], separate: [] }
        };
    }

    function normalizeOptions(options, members) {
        const raw = options && typeof options === "object" ? options : {};
        const result = {
            avoidRepeatedPairs: raw.avoidRepeatedPairs === true,
            leaders: raw.leaders === true,
            topics: raw.topics === true
        };
        const customTopics = normalizeTopics(raw.customTopics);
        if (customTopics.length > 0) result.customTopics = customTopics;
        result.rules = normalizeRules(raw.rules, members);
        return result;
    }

    function findRuleContradictions(rules, members) {
        const collected = collectRulePairs(rules, members);
        const parent = new Map();

        const find = (key) => {
            if (!parent.has(key)) parent.set(key, key);
            let root = key;
            while (parent.get(root) !== root) root = parent.get(root);
            let current = key;
            while (parent.get(current) !== root) {
                const next = parent.get(current);
                parent.set(current, root);
                current = next;
            }
            return root;
        };

        const union = (a, b) => {
            const rootA = find(a);
            const rootB = find(b);
            if (rootA !== rootB) parent.set(rootB, rootA);
        };

        collected.together.forEach((entry) => union(entry.keyA, entry.keyB));
        for (const entry of collected.separate) {
            if (find(entry.keyA) === find(entry.keyB)) {
                return `Aturan bentrok: ${entry.a} dan ${entry.b} harus bersama sekaligus tidak boleh sekelompok.`;
            }
        }

        return "";
    }

    function addRule(rules, kind, nameA, nameB, members) {
        const base = normalizeRules(rules, members);
        if (kind !== "together" && kind !== "separate") {
            return { ok: false, rules: base, message: "Jenis aturan tidak valid." };
        }

        const roster = rosterNames(members);
        const keyA = typeof nameA === "string" ? nameKey(nameA) : "";
        const keyB = typeof nameB === "string" ? nameKey(nameB) : "";
        if (!keyA || !keyB) {
            return { ok: false, rules: base, message: "Pilih dua anggota terlebih dahulu." };
        }
        if (keyA === keyB) {
            return { ok: false, rules: base, message: "Pilih dua anggota yang berbeda." };
        }
        if (!roster.has(keyA) || !roster.has(keyB)) {
            return { ok: false, rules: base, message: "Anggota yang dipilih tidak ditemukan di daftar." };
        }

        const pair = pairKey(keyA, keyB);
        const exists = (list) => list.some(([a, b]) => pairKey(nameKey(a), nameKey(b)) === pair);
        const label = kind === "together" ? "harus bersama" : "jangan sekelompok";
        const otherLabel = kind === "together" ? "jangan sekelompok" : "harus bersama";
        if (exists(base[kind])) {
            return { ok: false, rules: base, message: `Aturan tersebut sudah ada: ${roster.get(keyA)} dan ${roster.get(keyB)} ${label}.` };
        }
        if (exists(base[kind === "together" ? "separate" : "together"])) {
            return {
                ok: false,
                rules: base,
                message: `Aturan bentrok: ${roster.get(keyA)} dan ${roster.get(keyB)} sudah ditandai ${otherLabel}.`
            };
        }

        const ordered = keyA <= keyB;
        const next = {
            together: base.together.map((entry) => [...entry]),
            separate: base.separate.map((entry) => [...entry])
        };
        next[kind].push(ordered
            ? [roster.get(keyA), roster.get(keyB)]
            : [roster.get(keyB), roster.get(keyA)]);

        const contradiction = findRuleContradictions(next, members);
        if (contradiction) return { ok: false, rules: base, message: contradiction };

        return { ok: true, rules: normalizeRules(next, members), message: "" };
    }

    function removeRule(rules, kind, index) {
        const source = rules && typeof rules === "object" ? rules : {};
        const result = {
            together: Array.isArray(source.together) ? source.together.map((entry) => [...entry]) : [],
            separate: Array.isArray(source.separate) ? source.separate.map((entry) => [...entry]) : []
        };
        if ((kind === "together" || kind === "separate") && Number.isInteger(index) && index >= 0 && index < result[kind].length) {
            result[kind].splice(index, 1);
        }
        return result;
    }

    function reconcileRules(rules, members, renames) {
        const remap = (name) => {
            const key = typeof name === "string" ? name.trim().toLowerCase() : "";
            return renames && Object.prototype.hasOwnProperty.call(renames, key) ? renames[key] : name;
        };
        const source = rules && typeof rules === "object" ? rules : {};
        const mapped = { together: [], separate: [] };

        ["together", "separate"].forEach((kind) => {
            if (!Array.isArray(source[kind])) return;
            source[kind].forEach((entry) => {
                if (!Array.isArray(entry) || entry.length !== 2) return;
                mapped[kind].push([remap(entry[0]), remap(entry[1])]);
            });
        });

        return normalizeRules(mapped, members);
    }

    function evaluateRules(groups, members, rules) {
        const active = normalizeRules(rules, members);
        const groupByName = new Map();

        (Array.isArray(groups) ? groups : []).forEach((group, groupIndex) => {
            (group && Array.isArray(group.members) ? group.members : []).forEach((member) => {
                const key = nameKey(member);
                if (key && !groupByName.has(key)) groupByName.set(key, groupIndex);
            });
        });

        const violations = [];
        active.together.forEach(([a, b]) => {
            const groupA = groupByName.get(a.toLowerCase());
            const groupB = groupByName.get(b.toLowerCase());
            if (groupA === undefined || groupB === undefined || groupA !== groupB) {
                violations.push({ type: "together", a, b });
            }
        });
        active.separate.forEach(([a, b]) => {
            const groupA = groupByName.get(a.toLowerCase());
            const groupB = groupByName.get(b.toLowerCase());
            if (groupA !== undefined && groupB !== undefined && groupA === groupB) {
                violations.push({ type: "separate", a, b });
            }
        });

        return { ok: violations.length === 0, violations, active };
    }

    function generatePairCounts(history, memberKeys) {
        const counts = new Map();
        if (!Array.isArray(history)) return counts;

        history.forEach((session) => {
            if (!session || !Array.isArray(session.groups)) return;
            session.groups.forEach((group) => {
                const keys = [];
                (group && Array.isArray(group.members) ? group.members : []).forEach((member) => {
                    const key = nameKey(member);
                    if (!key || !memberKeys.has(key) || keys.includes(key)) return;
                    keys.push(key);
                });
                for (let i = 0; i < keys.length; i += 1) {
                    for (let j = i + 1; j < keys.length; j += 1) {
                        const key = pairKey(keys[i], keys[j]);
                        counts.set(key, (counts.get(key) || 0) + 1);
                    }
                }
            });
        });

        return counts;
    }

    function computeGroupingStats(groups, historyCounts, avoidPairs) {
        let totalPairs = 0;
        let repeatedPairs = 0;
        let repeatOccurrences = 0;

        groups.forEach((group) => {
            const keys = group.members.map(nameKey);
            for (let i = 0; i < keys.length; i += 1) {
                for (let j = i + 1; j < keys.length; j += 1) {
                    totalPairs += 1;
                    const count = historyCounts.get(pairKey(keys[i], keys[j])) || 0;
                    if (count > 0) {
                        repeatedPairs += 1;
                        repeatOccurrences += count;
                    }
                }
            }
        });

        return {
            avoidPairs: Boolean(avoidPairs),
            totalPairs,
            repeatedPairs,
            repeatOccurrences
        };
    }

    function assignLeaders(groups) {
        return groups.map((group) => {
            if (!group.members.length) return group;
            const leader = group.members[Math.floor(Math.random() * group.members.length)];
            return { ...group, leader: memberName(leader) };
        });
    }

    function assignTopics(groups, customTopics) {
        const normalizedTopics = normalizeTopics(customTopics);
        const sourceTopics = normalizedTopics.length > 0 ? normalizedTopics : TASK_TOPICS;
        let pool = shuffleArray(sourceTopics);
        let cursor = 0;
        let previous = "";

        return groups.map((group) => {
            if (cursor >= pool.length) {
                pool = shuffleArray(sourceTopics);
                if (pool.length > 1 && pool[0] === previous) {
                    [pool[0], pool[1]] = [pool[1], pool[0]];
                }
                cursor = 0;
            }

            const topic = pool[cursor];
            cursor += 1;
            previous = topic;
            return { ...group, topic };
        });
    }

    const app = window.DeTim = window.DeTim || {};

    app.grouping = {
        TASK_TOPICS,
        shuffleArray,
        createGroups,
        moveMember,
        validateGroupCount,
        validateMaxPerGroup,
        groupCountForMaxPerGroup,
        describeDistribution,
        defaultOptions,
        normalizeOptions,
        normalizeTopics,
        normalizeRules,
        addRule,
        removeRule,
        reconcileRules,
        findRuleContradictions,
        evaluateRules,
        generatePairCounts,
        computeGroupingStats,
        assignLeaders,
        assignTopics
    };
})();
