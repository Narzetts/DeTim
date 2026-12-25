(function () {
    "use strict";

    const storage = window.DeTim.storage;
    const grouping = window.DeTim.grouping;
    const memberTools = window.DeTim.members;
    const historyTools = window.DeTim.history;
    const classesTools = window.DeTim.classes;
    const exporter = window.DeTim.exporter;

    const byId = (id) => document.getElementById(id);

    const SHUFFLE_DURATION_MS = 1000;
    const SHUFFLE_MAX_LANES = 3;
    const SHUFFLE_SLOTS = 3;
    const LIST_FLIP_DURATION_MS = 190;
    const MAX_IMPORT_FILE_SIZE = 5 * 1024 * 1024;
    const CONFETTI_PIECE_COUNT = 30;

    const dom = {
        themeColor: byId("themeColor"),
        storageNotice: byId("storageNotice"),
        storageNoticeText: byId("storageNoticeText"),
        memberForm: byId("memberForm"),
        memberInput: byId("memberInput"),
        memberGenderInput: byId("memberGenderInput"),
        memberStatus: byId("memberStatus"),
        duplicateStatus: byId("duplicateStatus"),
        memberError: byId("memberError"),
        addMembersBtn: byId("addMembersBtn"),
        clearInputBtn: byId("clearInputBtn"),
        membersList: byId("membersList"),
        membersCount: byId("membersCount"),
        membersEmpty: byId("membersEmpty"),
        clearMembersBtn: byId("clearMembersBtn"),
        configForm: byId("configForm"),
        groupCountHeading: byId("groupCountHeading"),
        groupModeSelect: byId("groupModeSelect"),
        groupStepper: byId("groupStepper"),
        groupCountInput: byId("groupCountInput"),
        groupCountHint: byId("groupCountHint"),
        groupCountError: byId("groupCountError"),
        distributionHint: byId("distributionHint"),
        decreaseGroups: byId("decreaseGroups"),
        increaseGroups: byId("increaseGroups"),
        generateBtn: byId("generateBtn"),
        advancedOptions: byId("advancedOptions"),
        avoidPairsOption: byId("avoidPairsOption"),
        leaderOption: byId("leaderOption"),
        topicOption: byId("topicOption"),
        customTopicsInput: byId("customTopicsInput"),
        savedClassForm: byId("savedClassForm"),
        savedClassNameInput: byId("savedClassNameInput"),
        savedClassError: byId("savedClassError"),
        savedClassesList: byId("savedClassesList"),
        savedClassesEmpty: byId("savedClassesEmpty"),
        savedClassesStatus: byId("savedClassesStatus"),
        ruleMemberA: byId("ruleMemberA"),
        ruleMemberB: byId("ruleMemberB"),
        ruleKind: byId("ruleKind"),
        addRuleBtn: byId("addRuleBtn"),
        ruleError: byId("ruleError"),
        rulesList: byId("rulesList"),
        rulesEmpty: byId("rulesEmpty"),
        rulesStatus: byId("rulesStatus"),
        resultsTitle: byId("resultsTitle"),
        resultStatus: byId("resultStatus"),
        resultMeta: byId("resultMeta"),
        resultHint: byId("resultHint"),
        resultActions: byId("resultActions"),
        shuffleStage: byId("shuffleStage"),
        shuffleKicker: byId("shuffleKicker"),
        shuffleTitle: byId("shuffleTitle"),
        shufflePercent: byId("shufflePercent"),
        shuffleLanes: byId("shuffleLanes"),
        shuffleProgressBar: byId("shuffleProgressBar"),
        shuffleFoot: byId("shuffleFoot"),
        shuffleSkipBtn: byId("shuffleSkipBtn"),
        shuffleStatus: byId("shuffleStatus"),
        regenerateBtn: byId("regenerateBtn"),
        presentBtn: byId("presentBtn"),
        copyAllBtn: byId("copyAllBtn"),
        shareBtn: byId("shareBtn"),
        downloadBtn: byId("downloadBtn"),
        printBtn: byId("printBtn"),
        staleBanner: byId("staleBanner"),
        staleMessage: byId("staleMessage"),
        refreshStaleBtn: byId("refreshStaleBtn"),
        resultsEmpty: byId("resultsEmpty"),
        resultsSection: byId("hasil"),
        groupsGrid: byId("groupsGrid"),
        historyList: byId("historyList"),
        historyEmpty: byId("historyEmpty"),
        clearHistoryBtn: byId("clearHistoryBtn"),
        resetSessionBtn: byId("resetSessionBtn"),
        exportJsonBtn: byId("exportJsonBtn"),
        importJsonBtn: byId("importJsonBtn"),
        importJsonInput: byId("importJsonInput"),
        deleteAllBtn: byId("deleteAllBtn"),
        toastRegion: byId("toastRegion"),
        presentationDialog: byId("presentationDialog"),
        presentationTitle: byId("presentationTitle"),
        presentationProgress: byId("presentationProgress"),
        presentationProgressBar: byId("presentationProgressBar"),
        presentationStage: byId("presentationStage"),
        presentationPrevBtn: byId("presentationPrevBtn"),
        presentationNextBtn: byId("presentationNextBtn"),
        presentationNextLabel: byId("presentationNextLabel"),
        presentationCloseBtn: byId("presentationCloseBtn"),
        presentationStatus: byId("presentationStatus"),
        confettiLayer: byId("confettiLayer"),
        confirmDialog: byId("confirmDialog"),
        confirmTitle: byId("confirmTitle"),
        confirmMessage: byId("confirmMessage"),
        confirmAccept: byId("confirmAccept"),
        printView: byId("printView")
    };


    let state = storage.createDefault();
    let editingMemberIndex = null;
    let editingGroupIndex = null;
    let dragState = null;
    let touchDrag = null;
    let storageIssue = null;
    let readWarning = null;
    let lastStorageCode = null;
    let groupCreation = null;
    let lockedControls = null;
    let hasRenderedMembers = false;
    let hasRenderedGroups = false;
    let suppressGroupMemberAnimation = false;
    let presentation = null;
    let resultRevision = 0;

    function createIcon(name, className) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", className || "icon");
        svg.setAttribute("aria-hidden", "true");

        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", `#${name}`);
        svg.appendChild(use);
        return svg;
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text != null) element.textContent = text;
        return element;
    }

    function setStatus(element, text, tone) {
        element.textContent = text;
        element.className = `status status--${tone}`;
    }

    function genderBadge(gender) {
        if (gender !== "male" && gender !== "female") return null;

        const badge = createElement("span", "gender-badge", gender === "male" ? "L" : "P");
        const label = memberTools.genderLabel(gender);
        badge.title = label;
        badge.setAttribute("aria-label", label);
        return badge;
    }

    function genderSummary(members) {
        const male = members.filter((member) => memberTools.memberGender(member) === "male").length;
        const female = members.filter((member) => memberTools.memberGender(member) === "female").length;
        const parts = [];

        if (male > 0) parts.push(`${male} L`);
        if (female > 0) parts.push(`${female} P`);
        return parts.join(" · ");
    }

    function memberLabel(count) {
        return `${count} anggota`;
    }

    function groupLabel(count) {
        return `${count} kelompok`;
    }

    function prefersReducedMotion() {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function cloneOptionsState(options) {
        const raw = options && typeof options === "object" ? options : {};
        const pairs = (list) => (Array.isArray(list)
            ? list.filter((entry) => Array.isArray(entry)).map((entry) => [...entry])
            : []);
        const copy = {
            avoidRepeatedPairs: raw.avoidRepeatedPairs === true,
            leaders: raw.leaders === true,
            topics: raw.topics === true
        };
        const customTopics = grouping.normalizeTopics(raw.customTopics);
        if (customTopics.length > 0) copy.customTopics = customTopics;
        copy.rules = {
            together: pairs(raw.rules && raw.rules.together),
            separate: pairs(raw.rules && raw.rules.separate)
        };
        return copy;
    }

    function optionsSignature(options) {
        const raw = options && typeof options === "object" ? options : {};
        const rules = raw.rules && typeof raw.rules === "object" ? raw.rules : {};
        const canonical = (list) => (Array.isArray(list) ? list : [])
            .filter((entry) => Array.isArray(entry) && entry.length === 2)
            .map(([a, b]) => [String(a).trim().toLowerCase(), String(b).trim().toLowerCase()].sort().join("\u0000"))
            .sort()
            .join("\u0001");
        return [
            raw.avoidRepeatedPairs === true ? "1" : "0",
            raw.leaders === true ? "1" : "0",
            raw.topics === true ? "1" : "0",
            grouping.normalizeTopics(raw.customTopics).join("\u0001"),
            canonical(rules.together),
            canonical(rules.separate)
        ].join("|");
    }

    function normalizeStateOptions() {
        state.options = grouping.normalizeOptions(state.options, state.members);
        return state.options;
    }

    function ensureGroupLeaders(groups) {
        return groups.map((group) => {
            if (!group || !Array.isArray(group.members) || group.members.length === 0) return group;
            const leaderKey = typeof group.leader === "string" ? memberTools.nameKey(group.leader) : "";
            if (leaderKey && group.members.some((member) => memberTools.nameKey(member) === leaderKey)) {
                return { ...group, leader: group.leader };
            }
            const leader = group.members[Math.floor(Math.random() * group.members.length)];
            return { ...group, leader: memberTools.memberName(leader) };
        });
    }

    function clearRuleError() {
        dom.ruleError.hidden = true;
        dom.ruleError.textContent = "";
    }

    function showRuleError(message) {
        dom.ruleError.textContent = message;
        dom.ruleError.hidden = false;
    }

    function fillRuleSelect(select, members, preferredName, emptyLabel) {
        select.replaceChildren();
        if (members.length === 0) {
            const option = createElement("option", "", emptyLabel || "Belum ada anggota hadir");
            option.value = "";
            select.appendChild(option);
            select.value = "";
            return "";
        }

        members.forEach((member) => {
            const name = memberTools.memberName(member);
            const option = createElement("option", "", name);
            option.value = name;
            select.appendChild(option);
        });

        const preferredKey = typeof preferredName === "string" ? memberTools.nameKey(preferredName) : "";
        const match = preferredKey
            ? members.find((member) => memberTools.nameKey(member) === preferredKey)
            : null;
        const chosen = match ? memberTools.memberName(match) : memberTools.memberName(members[0]);
        select.value = chosen;
        return chosen;
    }

    function renderAdvancedOptions() {
        const attending = memberTools.attendingMembers(state.members);
        dom.avoidPairsOption.checked = state.options.avoidRepeatedPairs === true;
        dom.leaderOption.checked = state.options.leaders === true;
        dom.topicOption.checked = state.options.topics === true;
        dom.customTopicsInput.value = grouping.normalizeTopics(state.options.customTopics).join("\n");

        const previousA = dom.ruleMemberA.value;
        const previousB = dom.ruleMemberB.value;
        const canRule = attending.length >= 2;
        dom.ruleMemberA.disabled = !canRule;
        dom.ruleMemberB.disabled = !canRule;
        dom.ruleKind.disabled = !canRule;
        dom.addRuleBtn.disabled = !canRule;

        if (!canRule) {
            const emptyLabel = attending.length === 0 ? "Belum ada anggota hadir" : "Butuh minimal 2 anggota hadir";
            fillRuleSelect(dom.ruleMemberA, [], "", emptyLabel);
            fillRuleSelect(dom.ruleMemberB, [], "", emptyLabel);
        } else {
            const first = fillRuleSelect(dom.ruleMemberA, attending, previousA);
            fillRuleSelect(dom.ruleMemberB, attending, previousB);
            if (dom.ruleMemberB.value && memberTools.nameKey(dom.ruleMemberB.value) === memberTools.nameKey(first)) {
                const alternative = attending.find((member) => memberTools.nameKey(member) !== memberTools.nameKey(first));
                if (alternative) dom.ruleMemberB.value = memberTools.memberName(alternative);
            }
        }

        clearRuleError();

        const rules = state.options.rules || { together: [], separate: [] };
        const entries = [];
        [["together", "Harus bersama"], ["separate", "Jangan sekelompok"]].forEach(([kind, label]) => {
            (Array.isArray(rules[kind]) ? rules[kind] : []).forEach((pair, index) => {
                if (!Array.isArray(pair) || pair.length !== 2) return;
                entries.push({ kind, label, index, a: pair[0], b: pair[1] });
            });
        });

        const fragment = document.createDocumentFragment();
        entries.forEach((entry) => {
            const item = createElement("li", "rule-item");
            item.appendChild(createElement("span", `rule-tag rule-tag--${entry.kind}`, entry.label));
            item.appendChild(createElement("span", "rule-names", `${entry.a} dan ${entry.b}`));

            const remove = createElement("button", "icon-button rule-remove");
            remove.type = "button";
            remove.dataset.ruleKind = entry.kind;
            remove.dataset.ruleIndex = String(entry.index);
            remove.setAttribute("aria-label", `Hapus aturan ${entry.a} dan ${entry.b} (${entry.label.toLowerCase()})`);
            remove.appendChild(createIcon("i-x"));
            item.appendChild(remove);

            fragment.appendChild(item);
        });

        dom.rulesList.replaceChildren(fragment);
        dom.rulesList.hidden = entries.length === 0;
        dom.rulesEmpty.hidden = entries.length > 0;
    }

    function capturePositions(container, selector, keyAttribute) {
        const positions = new Map();
        if (!container || prefersReducedMotion()) return positions;
        container.querySelectorAll(selector).forEach((element) => {
            const key = element.dataset[keyAttribute];
            if (!key) return;
            const rect = element.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) return;
            positions.set(key, rect);
        });
        return positions;
    }

    function animateListChanges(container, previous, selector, keyAttribute) {
        if (!container || !previous || prefersReducedMotion()) return;

        container.querySelectorAll(selector).forEach((element) => {
            const key = element.dataset[keyAttribute];
            const nextRect = element.getBoundingClientRect();
            if (nextRect.width === 0 && nextRect.height === 0) return;
            const previousRect = key ? previous.get(key) : null;

            if (previousRect) {
                const dx = previousRect.left - nextRect.left;
                const dy = previousRect.top - nextRect.top;
                if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
                if (typeof element.animate === "function") {
                    element.animate(
                        [
                            { transform: `translate(${dx}px, ${dy}px)` },
                            { transform: "translate(0, 0)" }
                        ],
                        { duration: LIST_FLIP_DURATION_MS, easing: "cubic-bezier(0.2, 0.7, 0.25, 1)" }
                    );
                }
                return;
            }

            element.classList.add("is-entering");
            const cleanup = () => element.classList.remove("is-entering");
            element.addEventListener("animationend", cleanup, { once: true });
            window.setTimeout(cleanup, 400);
        });
    }

    function notify(message, type, options) {
        const settings = options || {};
        const toastType = type || "success";
        const toast = createElement("div", `toast toast--${toastType}`);
        toast.setAttribute("role", toastType === "error" ? "alert" : "status");

        const iconName = toastType === "success" || toastType === "info"
            ? "i-check"
            : "i-alert";
        const icon = createIcon(iconName, "icon toast__icon");
        toast.appendChild(icon);

        const body = createElement("div", "toast__body");
        body.appendChild(createElement("p", "toast__message", message));

        if (settings.action) {
            const action = createElement("button", "toast__action", settings.action.label);
            action.type = "button";
            action.addEventListener("click", () => {
                if (groupCreation) return;
                remove();
                settings.action.onClick();
            });
            body.appendChild(action);
        }

        toast.appendChild(body);

        const close = createElement("button", "toast__close");
        close.type = "button";
        close.setAttribute("aria-label", "Tutup notifikasi");
        close.appendChild(createIcon("i-x"));
        toast.appendChild(close);

        let remaining = settings.duration || (toastType === "error" ? 7000 : 5200);
        let timer = null;
        let startedAt = Date.now();

        const remove = () => {
            window.clearTimeout(timer);
            toast.remove();
        };

        const startTimer = () => {
            startedAt = Date.now();
            timer = window.setTimeout(remove, remaining);
        };

        close.addEventListener("click", remove);
        toast.addEventListener("mouseenter", () => {
            window.clearTimeout(timer);
            remaining -= Date.now() - startedAt;
        });
        toast.addEventListener("mouseleave", () => {
            if (remaining > 400) startTimer();
        });

        while (dom.toastRegion.children.length >= 3) {
            dom.toastRegion.firstElementChild.remove();
        }

        dom.toastRegion.appendChild(toast);
        startTimer();
    }

    function confirmAction(options) {
        if (typeof dom.confirmDialog.showModal !== "function") {
            return Promise.resolve(window.confirm(`${options.title}\n\n${options.message}`));
        }

        if (dom.confirmDialog.open) return Promise.resolve(false);

        dom.confirmTitle.textContent = options.title;
        dom.confirmMessage.textContent = options.message;
        dom.confirmAccept.textContent = options.confirmLabel || "Hapus";
        dom.confirmAccept.className = options.tone === "primary"
            ? "btn btn--primary"
            : "btn btn--danger";
        dom.confirmDialog.returnValue = "";

        return new Promise((resolve) => {
            const onClose = () => {
                dom.confirmDialog.removeEventListener("close", onClose);
                resolve(dom.confirmDialog.returnValue === "confirm");
            };

            dom.confirmDialog.addEventListener("close", onClose);
            dom.confirmDialog.showModal();
        });
    }

    function applyTheme(theme) {
        const resolved = theme === "dark" ? "dark" : "light";
        state.settings.theme = resolved;

        document.documentElement.setAttribute("data-theme", resolved);
        dom.themeColor.setAttribute("content", resolved === "dark" ? "#1C1216" : "#FBF7EE");
    }

    function handleStorageFailure(code) {
        if (code === "quota") {
            storageIssue = "quota";
        } else if (code === "unavailable") {
            storageIssue = "unavailable";
        } else if (code === "invalid") {
            storageIssue = "write";
        } else {
            storageIssue = "write";
        }

        const messages = {
            quota: "Penyimpanan perangkat penuh. Hapus sebagian riwayat agar perubahan baru dapat disimpan.",
            unavailable: "Penyimpanan lokal tidak tersedia. Data hanya bertahan selama tab ini terbuka.",
            invalid: "Data gagal disimpan di perangkat ini.",
            write: "Data gagal disimpan di perangkat ini."
        };

        if (lastStorageCode !== code) {
            notify(messages[code] || messages.write, "error");
            lastStorageCode = code;
        }

        renderStorageStatus();
    }

    function renderStorageStatus() {
        const available = storage.isAvailable();
        let notice = "";

        if (!available || storageIssue === "unavailable") {
            notice = "Penyimpanan lokal tidak tersedia di browser ini. Data hanya bertahan selama tab terbuka. Unduh hasil sebagai TXT agar tidak hilang.";
        } else if (storageIssue === "quota") {
            notice = "Penyimpanan perangkat penuh. Perubahan tetap ada di tab ini, tetapi tidak akan bertahan setelah halaman ditutup. Hapus sebagian riwayat untuk melanjutkan penyimpanan.";
        } else if (storageIssue === "write") {
            notice = "Data gagal disimpan di perangkat ini. Unduh hasil sebagai TXT agar tidak hilang.";
        } else if (readWarning) {
            notice = readWarning;
        }

        dom.storageNoticeText.textContent = notice;
        dom.storageNotice.hidden = !notice;
    }

    function persist() {
        state.updatedAt = new Date().toISOString();
        const result = storage.write(state);

        if (!result.ok) {
            handleStorageFailure(result.code);
            return false;
        }

        if (result.data) state.updatedAt = result.data.updatedAt;
        storageIssue = null;
        readWarning = null;
        lastStorageCode = null;
        renderStorageStatus();
        return true;
    }

    function attendingCount() {
        return memberTools.attendingCount(state.members);
    }

    function absentCount() {
        return memberTools.absentCount(state.members);
    }

    function normalizeGroupCount() {
        const present = attendingCount();
        state.groupMode = state.groupMode === "perGroup" ? "perGroup" : "count";
        state.maxPerGroup = Number.isInteger(state.maxPerGroup)
            && Number.isSafeInteger(state.maxPerGroup)
            && state.maxPerGroup >= 1
            ? state.maxPerGroup
            : (storage.DEFAULT_MAX_PER_GROUP || 5);

        if (state.groupMode === "perGroup") {
            state.groupCount = present > 0
                ? grouping.groupCountForMaxPerGroup(present, state.maxPerGroup)
                : 2;
            return;
        }

        if (present === 0) {
            state.groupCount = 2;
            return;
        }

        const count = Number.isInteger(state.groupCount) ? state.groupCount : 1;
        state.groupCount = Math.min(Math.max(count, 1), present);
    }

    function updateInputPreview() {
        const analysis = memberTools.analyze(dom.memberInput.value, state.members);

        if (analysis.detected === 0) {
            dom.memberStatus.textContent = "Belum ada nama di kolom input.";
        } else {
            dom.memberStatus.textContent = `${analysis.detected} nama terdeteksi. ${analysis.newNames.length} siap ditambahkan.`;
        }

        if (analysis.duplicates.length === 0) {
            dom.duplicateStatus.hidden = true;
            dom.duplicateStatus.textContent = "";
            return;
        }

        const names = [...new Set(analysis.duplicates.map((entry) => entry.name))];
        const preview = names.slice(0, 3).join(", ");
        const rest = names.length > 3 ? ` dan ${names.length - 3} nama lain` : "";

        dom.duplicateStatus.textContent = `${analysis.duplicates.length} nama ganda atau sudah terdaftar akan dilewati: ${preview}${rest}.`;
        dom.duplicateStatus.hidden = false;
    }

    function showMemberError(message) {
        dom.memberError.textContent = message;
        dom.memberError.hidden = false;
        dom.memberInput.classList.add("is-invalid");
        dom.memberInput.setAttribute("aria-invalid", "true");
        dom.memberInput.focus();
    }

    function clearMemberError() {
        dom.memberError.hidden = true;
        dom.memberError.textContent = "";
        dom.memberInput.classList.remove("is-invalid");
        dom.memberInput.removeAttribute("aria-invalid");
    }

    function showGroupError(message, focusInput) {
        dom.groupCountError.textContent = message;
        dom.groupCountError.hidden = false;
        dom.groupCountInput.classList.add("is-invalid");
        dom.groupCountInput.setAttribute("aria-invalid", "true");

        if (focusInput !== false) {
            dom.groupCountInput.focus();
            dom.groupCountInput.select();
        }
    }

    function clearGroupError() {
        dom.groupCountError.hidden = true;
        dom.groupCountError.textContent = "";
        dom.groupCountInput.classList.remove("is-invalid");
        dom.groupCountInput.removeAttribute("aria-invalid");
    }

    function updateDistributionPreview() {
        const memberCount = state.members.length;
        const presentCount = attendingCount();

        if (memberCount === 0) {
            dom.distributionHint.textContent = "Tambahkan anggota untuk melihat pembagian.";
            return;
        }

        if (presentCount === 0) {
            dom.distributionHint.textContent = "Tandai minimal satu anggota hadir untuk melihat pembagian.";
            return;
        }

        const isPerGroup = state.groupMode === "perGroup";
        const groupCount = isPerGroup
            ? grouping.groupCountForMaxPerGroup(presentCount, state.maxPerGroup)
            : state.groupCount;
        const distribution = grouping.describeDistribution(presentCount, groupCount);
        if (!distribution) {
            dom.distributionHint.textContent = isPerGroup
                ? "Periksa maksimal orang per kelompok."
                : "Periksa jumlah kelompok.";
            return;
        }

        if (isPerGroup) {
            const lead = `${groupLabel(groupCount)} · maksimal ${state.maxPerGroup} orang per kelompok. `;
            if (distribution.min === distribution.max) {
                dom.distributionHint.textContent = `${lead}Setiap kelompok berisi ${distribution.min} anggota.`;
                return;
            }

            dom.distributionHint.textContent = `${lead}${distribution.largeGroups} kelompok berisi ${distribution.max} anggota, ${distribution.smallGroups} kelompok berisi ${distribution.min} anggota.`;
            return;
        }

        if (distribution.min === distribution.max) {
            dom.distributionHint.textContent = `Setiap kelompok berisi ${distribution.min} anggota.`;
            return;
        }

        dom.distributionHint.textContent = `${distribution.largeGroups} kelompok berisi ${distribution.max} anggota, ${distribution.smallGroups} kelompok berisi ${distribution.min} anggota.`;
    }

    function renderMembers() {
        const count = state.members.length;
        const presentCount = attendingCount();
        const notPresentCount = count - presentCount;
        dom.membersCount.textContent = notPresentCount > 0
            ? `${memberLabel(count)} · ${presentCount} hadir, ${notPresentCount} tidak hadir`
            : memberLabel(count);
        dom.clearMembersBtn.disabled = count === 0;
        dom.membersEmpty.hidden = count > 0;

        const animateChanges = hasRenderedMembers;
        const previousPositions = animateChanges
            ? capturePositions(dom.membersList, ".member-row", "memberKey")
            : null;
        const fragment = document.createDocumentFragment();

        state.members.forEach((member, index) => {
            const name = memberTools.memberName(member);
            const absent = memberTools.isAbsent(member);
            const row = createElement(
                "li",
                `member-row${editingMemberIndex === index ? " member-row--editing" : ""}${absent ? " member-row--absent" : ""}`
            );
            row.dataset.index = String(index);
            row.dataset.memberKey = memberTools.nameKey(member);

            if (editingMemberIndex === index) {
                const form = createElement("form", "member-edit-form");
                form.dataset.editMember = String(index);

                const input = createElement("input", "inline-input");
                input.type = "text";
                input.value = name;
                input.autocomplete = "off";
                input.setAttribute("aria-label", `Ubah nama anggota ${index + 1}`);

                const select = createElement("select", "inline-select");
                select.setAttribute("aria-label", `Jenis kelamin ${name}`);
                [
                    ["", "Belum diisi"],
                    ["male", "Laki-laki"],
                    ["female", "Perempuan"]
                ].forEach(([value, label]) => {
                    const option = createElement("option", "", label);
                    option.value = value;
                    select.appendChild(option);
                });
                select.value = memberTools.memberGender(member);

                const save = createElement("button", "row-action");
                save.type = "submit";
                save.setAttribute("aria-label", "Simpan data anggota");
                save.appendChild(createIcon("i-check"));

                const cancel = createElement("button", "row-action");
                cancel.type = "button";
                cancel.dataset.action = "cancel-edit-member";
                cancel.dataset.index = String(index);
                cancel.setAttribute("aria-label", "Batalkan perubahan anggota");
                cancel.appendChild(createIcon("i-x"));

                form.append(input, select, save, cancel);
                row.appendChild(form);
            } else {
                const number = createElement("span", "member-index", String(index + 1).padStart(2, "0"));
                const label = createElement("span", "member-id");
                label.appendChild(createElement("span", "member-name", name));

                const badge = genderBadge(memberTools.memberGender(member));
                if (badge) label.appendChild(badge);

                if (absent) {
                    label.appendChild(createElement("span", "absence-badge", "Tidak hadir"));
                }

                const actions = createElement("div", "member-actions");

                const presence = createElement("button", "row-action row-action--presence");
                presence.type = "button";
                presence.dataset.action = "toggle-absent";
                presence.dataset.index = String(index);
                presence.setAttribute(
                    "aria-label",
                    absent ? `Tandai ${name} hadir kembali` : `Tandai ${name} tidak hadir`
                );
                presence.title = absent ? "Tandai hadir" : "Tandai tidak hadir";
                presence.appendChild(createIcon(absent ? "i-user-check" : "i-user-off"));

                const edit = createElement("button", "row-action");
                edit.type = "button";
                edit.dataset.action = "edit-member";
                edit.dataset.index = String(index);
                edit.setAttribute("aria-label", `Ubah data ${name}`);
                edit.appendChild(createIcon("i-pencil"));

                const remove = createElement("button", "row-action row-action--danger");
                remove.type = "button";
                remove.dataset.action = "delete-member";
                remove.dataset.index = String(index);
                remove.setAttribute("aria-label", `Hapus ${name}`);
                remove.appendChild(createIcon("i-trash"));

                actions.append(presence, edit, remove);
                row.append(number, label, actions);
            }

            fragment.appendChild(row);
        });

        dom.membersList.replaceChildren(fragment);
        if (animateChanges) {
            animateListChanges(dom.membersList, previousPositions, ".member-row", "memberKey");
        }
        hasRenderedMembers = true;

        if (editingMemberIndex !== null) {
            const input = dom.membersList.querySelector(".member-row--editing .inline-input");
            if (input) {
                input.focus();
                input.select();
            }
        }
    }

    function renderConfig() {
        const total = state.members.length;
        const presentCount = attendingCount();
        const notPresentCount = total - presentCount;
        const isPerGroup = state.groupMode === "perGroup";
        const max = isPerGroup
            ? Math.max(presentCount > 0 ? presentCount : 2, state.maxPerGroup)
            : (presentCount > 0 ? presentCount : 2);
        dom.groupModeSelect.value = isPerGroup ? "perGroup" : "count";
        dom.groupCountInput.max = String(max);
        dom.groupCountInput.value = String(isPerGroup ? state.maxPerGroup : state.groupCount);
        dom.groupCountHeading.textContent = isPerGroup
            ? "Maksimal orang per kelompok"
            : "Jumlah kelompok";
        dom.groupStepper.setAttribute(
            "aria-label",
            isPerGroup ? "Maksimal orang per kelompok" : "Jumlah kelompok"
        );
        dom.decreaseGroups.setAttribute(
            "aria-label",
            isPerGroup ? "Kurangi maksimal orang per kelompok" : "Kurangi jumlah kelompok"
        );
        dom.increaseGroups.setAttribute(
            "aria-label",
            isPerGroup ? "Tambah maksimal orang per kelompok" : "Tambah jumlah kelompok"
        );

        if (total === 0) {
            dom.groupCountHint.textContent = "Tambahkan anggota terlebih dahulu.";
        } else if (presentCount === 0) {
            dom.groupCountHint.textContent = "Semua anggota ditandai tidak hadir. Tandai minimal satu anggota hadir untuk membuat kelompok.";
        } else if (isPerGroup) {
            const absentNote = notPresentCount > 0
                ? ` ${notPresentCount} anggota tidak hadir tidak ikut dibagi.`
                : "";
            dom.groupCountHint.textContent = `Jumlah kelompok dihitung otomatis dari ${presentCount} anggota hadir, dibulatkan ke atas.${absentNote}`;
        } else if (total === 1) {
            dom.groupCountHint.textContent = "Tersedia 1 kelompok untuk 1 anggota.";
        } else if (notPresentCount > 0) {
            dom.groupCountHint.textContent = `Tentukan antara 1 dan ${presentCount}. ${notPresentCount} anggota tidak hadir tidak ikut dibagi.`;
        } else {
            dom.groupCountHint.textContent = `Tentukan antara 1 dan ${total}.`;
        }

        updateDistributionPreview();
        clearGroupError();
    }

    function renderResults() {
        const hasGroups = state.groups.length > 0;

        dom.resultActions.hidden = !hasGroups;
        dom.resultsEmpty.hidden = hasGroups;
        dom.groupsGrid.hidden = !hasGroups;
        dom.resultStatus.hidden = !hasGroups;
        dom.resultHint.hidden = !hasGroups;

        if (!hasGroups) {
            dom.groupsGrid.replaceChildren();
            dom.staleBanner.hidden = true;
            dom.resultMeta.textContent = "Belum ada hasil. Buat kelompok pertama Anda dari daftar anggota.";
            return;
        }

        const stale = getStaleState();
        const resultMemberCount = state.groups.reduce((total, group) => total + group.members.length, 0);
        const session = historyTools.find(state.history, state.activeSessionId);

        const metaParts = [
            session ? session.name : "Hasil saat ini",
            memberLabel(resultMemberCount),
            groupLabel(state.groups.length)
        ];

        const notPresentCount = absentCount();
        if (notPresentCount > 0) {
            metaParts.push(`${notPresentCount} tidak hadir`);
        }

        const resultOptions = session ? session.options : state.options;
        if (resultOptions && resultOptions.avoidRepeatedPairs === true) {
            const attending = memberTools.attendingMembers(state.members);
            const attendingKeys = new Set(attending.map((member) => memberTools.nameKey(member)));
            const previousHistory = state.history.filter((item) => item.id !== state.activeSessionId);
            const historyCounts = grouping.generatePairCounts(previousHistory, attendingKeys);
            const stats = grouping.computeGroupingStats(state.groups, historyCounts, true);
            metaParts.push(stats.repeatedPairs === 0
                ? "Tanpa pasangan berulang"
                : `${stats.repeatedPairs} pasangan berulang`);
        }

        if (session) {
            const updated = new Date(session.updatedAt).getTime() - new Date(session.createdAt).getTime();
            if (updated > 60000) {
                metaParts.push(`Diperbarui ${historyTools.formatTime(session.updatedAt)}`);
            }
        }

        dom.resultMeta.textContent = metaParts.join(" · ");
        setStatus(dom.resultStatus, stale.stale ? "Kedaluwarsa" : "Sesuai data", stale.stale ? "warning" : "success");

        dom.staleBanner.hidden = !stale.stale;
        if (stale.stale) {
            dom.staleMessage.textContent = stale.message;
            dom.refreshStaleBtn.hidden = attendingCount() === 0;
        }

        dom.groupsGrid.dataset.stale = String(stale.stale);
        renderGroupCards();

        if (editingGroupIndex !== null) {
            const input = dom.groupsGrid.querySelector(".group-rename .inline-input");
            if (input) {
                input.focus();
                input.select();
            }
        }
    }

    function renderGroupCards() {
        if (dragState) resetDragState();
        if (touchDrag) cleanupTouchDrag();

        const animateMembers = hasRenderedGroups && !suppressGroupMemberAnimation;
        const previousMemberPositions = animateMembers
            ? capturePositions(dom.groupsGrid, ".group-member", "memberKey")
            : null;
        const fragment = document.createDocumentFragment();

        state.groups.forEach((group, index) => {
            const card = createElement("article", "group-card");
            card.dataset.groupIndex = String(index);
            const counts = genderSummary(group.members);
            const countText = counts
                ? `${memberLabel(group.members.length)} · ${counts}`
                : memberLabel(group.members.length);

            const head = createElement("header", "group-card__head");
            const ordinal = createElement("span", "group-index", String(index + 1).padStart(2, "0"));
            const heading = createElement("div", "group-heading");

            if (editingGroupIndex === index) {
                const form = createElement("form", "group-rename");
                form.dataset.renameGroup = String(index);

                const input = createElement("input", "inline-input");
                input.type = "text";
                input.value = group.name;
                input.autocomplete = "off";
                input.setAttribute("aria-label", `Ubah nama kelompok ${index + 1}`);

                const save = createElement("button", "row-action");
                save.type = "submit";
                save.setAttribute("aria-label", "Simpan nama kelompok");
                save.appendChild(createIcon("i-check"));

                const cancel = createElement("button", "row-action");
                cancel.type = "button";
                cancel.dataset.action = "cancel-rename-group";
                cancel.dataset.index = String(index);
                cancel.setAttribute("aria-label", "Batalkan perubahan nama kelompok");
                cancel.appendChild(createIcon("i-x"));

                form.append(input, save, cancel);
                heading.appendChild(form);
                heading.appendChild(createElement("p", "group-count", countText));
            } else {
                heading.appendChild(createElement("h3", "group-name", group.name));
                heading.appendChild(createElement("p", "group-count", countText));
            }

            const topicText = typeof group.topic === "string" ? group.topic.trim() : "";
            if (topicText) {
                const topic = createElement("p", "group-topic");
                topic.appendChild(createElement("span", "group-topic__label", "Topik"));
                topic.appendChild(createElement("span", "group-topic__text", topicText));
                heading.appendChild(topic);
            }

            const tools = createElement("div", "group-tools");

            const copy = createElement("button", "row-action");
            copy.type = "button";
            copy.dataset.action = "copy-group";
            copy.dataset.index = String(index);
            copy.setAttribute("aria-label", `Salin ${group.name}`);
            copy.appendChild(createIcon("i-copy"));

            const edit = createElement("button", "row-action");
            edit.type = "button";
            edit.dataset.action = "edit-group";
            edit.dataset.index = String(index);
            edit.setAttribute("aria-label", `Ubah nama ${group.name}`);
            edit.appendChild(createIcon("i-pencil"));

            tools.append(copy, edit);
            head.append(ordinal, heading, tools);

            const list = createElement("ol", "group-members");
            const leaderKey = typeof group.leader === "string" ? memberTools.nameKey(group.leader) : "";
            group.members.forEach((member, memberIndex) => {
                const item = createElement("li", "group-member");
                item.draggable = true;
                item.tabIndex = 0;
                item.dataset.groupIndex = String(index);
                item.dataset.memberIndex = String(memberIndex);
                item.dataset.memberKey = memberTools.nameKey(member);
                const isLeader = Boolean(leaderKey) && memberTools.nameKey(member) === leaderKey;
                if (isLeader) item.classList.add("is-leader");

                item.appendChild(createIcon("i-grip", "icon group-member__grip"));
                item.appendChild(createElement("span", "group-member-index", String(memberIndex + 1)));
                item.appendChild(createElement("span", "group-member-name", memberTools.memberName(member)));

                const badges = [];
                if (isLeader) {
                    const leaderBadge = createElement("span", "leader-badge", "Ketua");
                    leaderBadge.title = "Ketua kelompok";
                    badges.push(leaderBadge);
                }
                const badge = genderBadge(memberTools.memberGender(member));
                if (badge) badges.push(badge);

                if (badges.length > 0) {
                    const badgeWrap = createElement("span", "group-member-badges");
                    badges.forEach((entry) => badgeWrap.appendChild(entry));
                    item.appendChild(badgeWrap);
                }

                list.appendChild(item);
            });

            card.append(head, list);
            fragment.appendChild(card);
        });

        dom.groupsGrid.replaceChildren(fragment);
        if (animateMembers) {
            animateListChanges(dom.groupsGrid, previousMemberPositions, ".group-member", "memberKey");
        }
        hasRenderedGroups = true;
    }

    function renderHistory() {
        const hasHistory = state.history.length > 0;
        dom.clearHistoryBtn.disabled = !hasHistory;
        dom.historyEmpty.hidden = hasHistory;
        dom.historyList.hidden = !hasHistory;

        if (!hasHistory) {
            dom.historyList.replaceChildren();
            return;
        }

        const fragment = document.createDocumentFragment();

        state.history.forEach((session) => {
            const active = session.id === state.activeSessionId;
            const row = createElement("li", `history-row${active ? " history-row--active" : ""}`);
            row.dataset.sessionId = session.id;

            const main = createElement("div", "history-main");
            const nameLine = createElement("div", "history-name-line");
            nameLine.appendChild(createElement("span", "history-name", session.name));

            if (active) {
                const badge = createElement("span", "status status--success", "Sedang ditampilkan");
                nameLine.appendChild(badge);
            }

            const attending = memberTools.attendingCount(session.members);
            const metaText = attending < session.members.length
                ? `${memberLabel(session.members.length)} (${attending} hadir) · ${groupLabel(session.groupCount)}`
                : `${memberLabel(session.members.length)} · ${groupLabel(session.groupCount)}`;
            const meta = createElement("p", "history-meta", metaText);

            main.append(nameLine, meta);

            const actions = createElement("div", "history-actions");

            const open = createElement("button", "btn btn--secondary", "Buka");
            open.type = "button";
            open.dataset.action = "open-session";
            open.dataset.sessionId = session.id;
            open.setAttribute("aria-label", `Buka ${session.name}`);

            const remove = createElement("button", "icon-button");
            remove.type = "button";
            remove.dataset.action = "delete-session";
            remove.dataset.sessionId = session.id;
            remove.setAttribute("aria-label", `Hapus ${session.name}`);
            remove.appendChild(createIcon("i-trash"));

            actions.append(open, remove);
            row.append(main, actions);
            fragment.appendChild(row);
        });

        dom.historyList.replaceChildren(fragment);
    }

    function getStaleState() {
        if (state.groups.length === 0) {
            return { stale: false, reason: "", message: "" };
        }

        const memberSignature = (member) => (
            `${memberTools.nameKey(member)}\u0000${memberTools.memberGender(member)}`
        );
        const reportedMembers = state.groups
            .flatMap((group) => group.members)
            .map(memberSignature)
            .sort();
        const attending = memberTools.attendingMembers(state.members);
        const currentMembers = attending
            .map(memberSignature)
            .sort();

        const membersDiffer = reportedMembers.length !== currentMembers.length
            || currentMembers.some((signature, index) => signature !== reportedMembers[index]);

        if (membersDiffer) {
            if (attending.length === 0) {
                return {
                    stale: true,
                    reason: "members",
                    message: "Semua anggota ditandai tidak hadir. Tandai minimal satu anggota hadir lalu acak ulang."
                };
            }

            return {
                stale: true,
                reason: "members",
                message: state.members.length === 0
                    ? "Daftar anggota sekarang kosong. Hasil di bawah berasal dari daftar sebelumnya."
                    : "Daftar anggota berubah setelah hasil ini dibuat. Acak ulang agar semua anggota terbaru ikut terbagi."
            };
        }

        if (state.groups.length !== state.groupCount) {
            return {
                stale: true,
                reason: "count",
                message: "Jumlah kelompok yang diminta berbeda dengan hasil yang ditampilkan. Acak ulang untuk menyesuaikan."
            };
        }

        const rulesCheck = grouping.evaluateRules(state.groups, attending, state.options.rules);
        if (!rulesCheck.ok) {
            return {
                stale: true,
                reason: "options",
                message: "Hasil di bawah belum memenuhi aturan pasangan terbaru. Acak ulang agar semua aturan terpenuhi."
            };
        }

        if (state.options.leaders === true) {
            const leadersComplete = state.groups.every((group) => {
                if (typeof group.leader !== "string" || !group.leader.trim()) return false;
                const leaderKey = memberTools.nameKey(group.leader);
                return group.members.some((member) => memberTools.nameKey(member) === leaderKey);
            });
            if (!leadersComplete) {
                return {
                    stale: true,
                    reason: "options",
                    message: "Opsi ketua kelompok aktif, tetapi hasil ini belum memiliki ketua di setiap kelompok. Acak ulang untuk memilih ketua."
                };
            }
        }

        if (state.options.topics === true) {
            const topicsComplete = state.groups.every((group) => (
                typeof group.topic === "string" && group.topic.trim().length > 0
            ));
            if (!topicsComplete) {
                return {
                    stale: true,
                    reason: "options",
                    message: "Opsi topik tugas acak aktif, tetapi hasil ini belum memiliki topik di setiap kelompok. Acak ulang untuk memilih topik."
                };
            }
        }

        const session = historyTools.find(state.history, state.activeSessionId);
        if (session && optionsSignature(session.options) !== optionsSignature(state.options)) {
            return {
                stale: true,
                reason: "options",
                message: "Opsi lanjutan berubah setelah hasil ini dibuat. Acak ulang agar hasil sesuai opsi terbaru."
            };
        }

        return { stale: false, reason: "", message: "" };
    }

    function updateResultStaleness() {
        if (state.groups.length === 0) return;

        const stale = getStaleState();
        setStatus(dom.resultStatus, stale.stale ? "Kedaluwarsa" : "Sesuai data", stale.stale ? "warning" : "success");
        dom.staleBanner.hidden = !stale.stale;
        dom.groupsGrid.dataset.stale = String(stale.stale);

        if (stale.stale) {
            dom.staleMessage.textContent = stale.message;
            dom.refreshStaleBtn.hidden = attendingCount() === 0;
        }
    }

    function renderSavedClasses() {
        const saved = Array.isArray(state.savedClasses) ? state.savedClasses : [];
        const hasSaved = saved.length > 0;
        dom.savedClassesEmpty.hidden = hasSaved;
        dom.savedClassesList.hidden = !hasSaved;
        dom.savedClassesList.replaceChildren();

        if (!hasSaved) return;

        const fragment = document.createDocumentFragment();

        saved.forEach((entry) => {
            const row = createElement("li", "saved-class");
            row.dataset.classId = entry.id;

            const main = createElement("div", "saved-class__main");
            main.appendChild(createElement("span", "saved-class__name", entry.name));

            const attending = memberTools.attendingCount(entry.members);
            const countText = attending < entry.members.length
                ? `${memberLabel(entry.members.length)} (${attending} hadir)`
                : memberLabel(entry.members.length);
            const date = entry.updatedAt || entry.createdAt;
            main.appendChild(createElement(
                "p",
                "saved-class__meta",
                `${countText} · ${historyTools.formatDate(date)}`
            ));

            const actions = createElement("div", "saved-class__actions");

            const load = createElement("button", "btn btn--secondary", "Muat");
            load.type = "button";
            load.dataset.action = "load-class";
            load.dataset.classId = entry.id;
            load.setAttribute("aria-label", `Muat daftar kelas ${entry.name}`);

            const remove = createElement("button", "icon-button");
            remove.type = "button";
            remove.dataset.action = "delete-class";
            remove.dataset.classId = entry.id;
            remove.setAttribute("aria-label", `Hapus daftar kelas ${entry.name}`);
            remove.appendChild(createIcon("i-trash"));

            actions.append(load, remove);
            row.append(main, actions);
            fragment.appendChild(row);
        });

        dom.savedClassesList.replaceChildren(fragment);
    }

    function renderAll() {
        renderStorageStatus();
        renderMembers();
        renderConfig();
        renderAdvancedOptions();
        renderSavedClasses();
        updateInputPreview();
        renderResults();
        renderHistory();
    }

    function getExportMeta() {
        const session = historyTools.find(state.history, state.activeSessionId);
        const flattened = state.groups.reduce((total, group) => total + group.members.length, 0);

        return {
            sessionName: session ? session.name : "Hasil saat ini",
            createdAt: session ? session.createdAt : state.updatedAt,
            memberCount: flattened,
            groupCount: state.groups.length,
            absentCount: absentCount(),
            stale: getStaleState().stale
        };
    }

    function scrollToResults() {
        const section = byId("hasil");
        section.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "start"
        });
        dom.resultsTitle.focus({ preventScroll: true });
    }

    function focusMemberAction(index, action) {
        const button = dom.membersList.querySelector(`[data-action="${action}"][data-index="${index}"]`);
        if (button) button.focus();
    }

    function focusGroupEdit(index) {
        const button = dom.groupsGrid.querySelector(`[data-action="edit-group"][data-index="${index}"]`);
        if (button) button.focus();
    }

    function addMembersFromInput() {
        const text = dom.memberInput.value;

        if (!text.trim()) {
            showMemberError("Isi minimal satu nama sebelum menambahkan anggota.");
            return;
        }

        const result = memberTools.addMembers(state.members, text, dom.memberGenderInput.value);

        if (result.newNames.length === 0) {
            const message = "Tidak ada anggota baru. Semua nama sudah terdaftar atau ganda.";
            dom.duplicateStatus.textContent = message;
            dom.duplicateStatus.hidden = false;
            notify(message, "warning");
            dom.memberInput.focus();
            return;
        }

        state.members = result.members;
        normalizeGroupCount();
        normalizeStateOptions();
        editingMemberIndex = null;
        dom.memberInput.value = "";
        clearMemberError();
        updateInputPreview();
        persist();
        renderAll();
        dom.memberInput.focus();

        const added = `${result.newNames.length} anggota ditambahkan.`;
        const skipped = result.duplicates.length > 0
            ? ` ${result.duplicates.length} nama ganda dilewati.`
            : "";
        notify(added + skipped, "success");
    }

    function saveMemberEdit(index, value, gender) {
        const previous = state.members[index];
        const result = memberTools.renameMember(state.members, index, value, gender);

        if (!result.ok) {
            notify(result.message, "error");
            const input = dom.membersList.querySelector(".member-row--editing .inline-input");
            if (input) {
                input.classList.add("is-invalid");
                input.focus();
                input.select();
            }
            return;
        }

        const current = result.members[index];
        const changed = previous !== undefined && (
            memberTools.memberName(previous) !== memberTools.memberName(current)
            || memberTools.memberGender(previous) !== memberTools.memberGender(current)
        );
        const previousName = previous === undefined ? "" : memberTools.memberName(previous);
        const currentName = memberTools.memberName(current);

        state.members = result.members;
        if (previousName && currentName && memberTools.nameKey(previousName) !== memberTools.nameKey(currentName)) {
            const renames = { [memberTools.nameKey(previousName)]: currentName };
            state.options = {
                ...state.options,
                rules: grouping.reconcileRules(state.options.rules, state.members, renames)
            };
        }
        normalizeStateOptions();
        editingMemberIndex = null;
        persist();
        renderAll();

        if (changed) {
            notify("Data anggota diperbarui.", "success");
        }

        focusMemberAction(index, "edit-member");
    }

    function deleteMember(index) {
        const member = state.members[index];
        if (!member) return;

        const name = memberTools.memberName(member);
        const previousOptions = cloneOptionsState(state.options);
        state.members = memberTools.removeMember(state.members, index);
        normalizeGroupCount();
        normalizeStateOptions();

        editingMemberIndex = null;
        persist();
        renderAll();

        if (state.members.length > 0) {
            focusMemberAction(Math.min(index, state.members.length - 1), "edit-member");
        } else {
            dom.memberInput.focus();
        }

        notify(`${name} dihapus.`, "info", {
            duration: 7000,
            action: {
                label: "Urungkan",
                onClick: () => {
                    const key = memberTools.nameKey(member);
                    if (state.members.some((existing) => memberTools.nameKey(existing) === key)) {
                        notify("Anggota tersebut sudah ada di daftar.", "warning");
                        return;
                    }

                    const next = [...state.members];
                    next.splice(Math.min(index, next.length), 0, member);
                    state.members = next;
                    state.options = grouping.normalizeOptions({
                        ...state.options,
                        rules: previousOptions.rules
                    }, state.members);
                    normalizeGroupCount();
                    persist();
                    renderAll();
                    notify(`${name} dikembalikan.`, "success");
                }
            }
        });
    }

    function toggleMemberAbsent(index) {
        const member = state.members[index];
        if (!member) return;

        const name = memberTools.memberName(member);
        const nextAbsent = !memberTools.isAbsent(member);
        const nextMembers = memberTools.setAbsent(state.members, index, nextAbsent);
        if (nextMembers === state.members) return;

        state.members = nextMembers;
        editingMemberIndex = null;
        normalizeGroupCount();
        normalizeStateOptions();
        persist();
        renderAll();
        focusMemberAction(index, "toggle-absent");

        notify(
            nextAbsent
                ? `${name} ditandai tidak hadir dan tidak ikut dibagi.`
                : `${name} kembali hadir dan akan ikut dibagi.`,
            nextAbsent ? "info" : "success"
        );
    }

    function cloneGroupList(groups) {
        return groups.map((group) => {
            const copy = {
                id: group.id,
                name: group.name,
                members: group.members.map((member) => memberTools.copyMember(member))
            };
            if (typeof group.leader === "string" && group.leader.trim()) {
                copy.leader = group.leader.trim();
            }
            if (typeof group.topic === "string" && group.topic.trim()) {
                copy.topic = group.topic.trim();
            }
            return copy;
        });
    }

    function syncActiveSessionGroups(groups) {
        const activeSession = historyTools.find(state.history, state.activeSessionId);
        if (!activeSession) return;

        state.history = state.history.map((session) => {
            if (session.id !== activeSession.id) return session;

            return {
                ...session,
                updatedAt: new Date().toISOString(),
                groups: cloneGroupList(groups)
            };
        });
    }

    function focusGroupMember(groupIndex, memberIndex) {
        const item = dom.groupsGrid.querySelector(
            `.group-member[data-group-index="${groupIndex}"][data-member-index="${memberIndex}"]`
        );
        if (item) item.focus();
    }

    function moveGroupMember(sourceGroupIndex, sourceMemberIndex, targetGroupIndex, targetInsertIndex, focusMoved) {
        const result = grouping.moveMember(
            state.groups,
            sourceGroupIndex,
            sourceMemberIndex,
            targetGroupIndex,
            targetInsertIndex
        );

        if (!result.ok) {
            notify(result.message, "warning");
            return false;
        }

        if (!result.changed) return false;

        const movedMember = state.groups[sourceGroupIndex].members[sourceMemberIndex];
        const movedName = memberTools.memberName(movedMember);
        const targetGroup = state.groups[targetGroupIndex];
        const previousGroups = state.groups;
        const previousHistory = state.history;

        state.groups = result.groups;
        if (state.groups.some((group) => typeof group.leader === "string" && group.leader.trim())) {
            state.groups = ensureGroupLeaders(state.groups);
        }
        editingGroupIndex = null;
        syncActiveSessionGroups(state.groups);
        persist();
        renderResults();

        if (focusMoved && result.position) {
            focusGroupMember(result.position.groupIndex, result.position.memberIndex);
        }

        const message = sourceGroupIndex === targetGroupIndex
            ? `Posisi ${movedName} di ${targetGroup.name} diperbarui.`
            : `${movedName} dipindahkan ke ${targetGroup.name}.`;

        notify(message, "success", {
            duration: 7000,
            action: {
                label: "Urungkan",
                onClick: () => {
                    state.groups = previousGroups;
                    state.history = previousHistory;
                    persist();
                    renderResults();
                    notify("Perpindahan anggota diurungkan.", "info");
                }
            }
        });

        return true;
    }

    function saveGroupName(index, value) {
        const name = memberTools.normalizeName(value);
        if (!name) {
            notify("Nama kelompok tidak boleh kosong.", "error");
            const input = dom.groupsGrid.querySelector(".group-rename .inline-input");
            if (input) {
                input.classList.add("is-invalid");
                input.focus();
                input.select();
            }
            return;
        }

        state.groups = state.groups.map((group, groupIndex) => (
            groupIndex === index ? { ...group, name } : group
        ));
        syncActiveSessionGroups(state.groups);

        editingGroupIndex = null;
        persist();
        renderResults();
        notify("Nama kelompok diperbarui.", "success");
        focusGroupEdit(index);
    }

    function validateGroupInput(raw) {
        const presentCount = attendingCount();

        if (state.groupMode === "perGroup") {
            const result = grouping.validateMaxPerGroup(raw, presentCount);
            if (!result.ok) return { ok: false, message: result.message };
            return {
                ok: true,
                value: result.value,
                maxPerGroup: result.value,
                groupCount: grouping.groupCountForMaxPerGroup(presentCount, result.value)
            };
        }

        const result = grouping.validateGroupCount(raw, presentCount);
        if (!result.ok) return { ok: false, message: result.message };
        return { ok: true, value: result.value, groupCount: result.value };
    }

    function handleGroupCountInput() {
        clearGroupError();

        if (state.members.length === 0) {
            dom.distributionHint.textContent = "Tambahkan anggota terlebih dahulu.";
            return;
        }

        const presentCount = attendingCount();
        if (presentCount === 0) {
            dom.distributionHint.textContent = "Tandai minimal satu anggota hadir untuk melihat pembagian.";
            return;
        }

        const raw = dom.groupCountInput.value.trim();
        if (!raw) {
            dom.distributionHint.textContent = state.groupMode === "perGroup"
                ? "Isi maksimal orang per kelompok untuk melihat pembagian."
                : "Isi jumlah kelompok untuk melihat pembagian.";
            return;
        }

        const result = validateGroupInput(raw);
        if (!result.ok) {
            dom.distributionHint.textContent = state.groupMode === "perGroup"
                ? "Periksa maksimal orang per kelompok."
                : "Periksa jumlah kelompok.";
            dom.groupCountError.textContent = result.message;
            dom.groupCountError.hidden = false;
            dom.groupCountInput.classList.add("is-invalid");
            dom.groupCountInput.setAttribute("aria-invalid", "true");
            return;
        }

        if (state.groupMode === "perGroup") {
            state.maxPerGroup = result.maxPerGroup;
            state.groupCount = result.groupCount;
        } else {
            state.groupCount = result.groupCount;
        }
        updateDistributionPreview();
        updateResultStaleness();
        persist();
    }

    function handleGroupCountBlur() {
        if (state.members.length === 0) {
            clearGroupError();
            return;
        }

        const presentCount = attendingCount();
        if (presentCount === 0) {
            clearGroupError();
            dom.groupCountInput.value = String(
                state.groupMode === "perGroup" ? state.maxPerGroup : state.groupCount
            );
            return;
        }

        const result = validateGroupInput(dom.groupCountInput.value);
        if (!result.ok) {
            showGroupError(result.message, false);
            return;
        }

        let changed = false;
        if (state.groupMode === "perGroup") {
            changed = state.maxPerGroup !== result.maxPerGroup;
            state.maxPerGroup = result.maxPerGroup;
            state.groupCount = result.groupCount;
        } else {
            changed = state.groupCount !== result.groupCount;
            state.groupCount = result.groupCount;
        }
        dom.groupCountInput.value = String(result.value);
        clearGroupError();
        updateDistributionPreview();
        updateResultStaleness();

        if (changed) persist();
    }

    function stepGroupCount(delta) {
        const isPerGroup = state.groupMode === "perGroup";
        const parsed = /^\d+$/.test(dom.groupCountInput.value.trim())
            ? Number(dom.groupCountInput.value.trim())
            : null;
        const fallback = isPerGroup ? state.maxPerGroup : state.groupCount;
        const current = Number.isSafeInteger(parsed) ? parsed : fallback;
        const presentCount = attendingCount();

        if (isPerGroup) {
            const max = Math.max(presentCount > 0 ? presentCount : 2, current);
            const next = Math.min(Math.max(current + delta, 1), max);
            state.maxPerGroup = next;
            state.groupCount = presentCount > 0
                ? grouping.groupCountForMaxPerGroup(presentCount, next)
                : 2;
        } else {
            const max = presentCount > 0 ? presentCount : 2;
            state.groupCount = Math.min(Math.max(current + delta, 1), max);
        }

        clearGroupError();
        persist();
        renderConfig();
        updateResultStaleness();
    }

    function handleGroupModeChange() {
        const mode = dom.groupModeSelect.value === "perGroup" ? "perGroup" : "count";
        if (state.groupMode === mode) return;
        state.groupMode = mode;
        normalizeGroupCount();
        clearGroupError();
        persist();
        renderConfig();
        updateResultStaleness();
    }

    function pickShuffleName(names, previous) {
        if (names.length === 0) return "";
        if (names.length === 1) return names[0];

        let index = Math.floor(Math.random() * names.length);
        if (names[index] === previous) {
            index = (index + 1 + Math.floor(Math.random() * (names.length - 1))) % names.length;
        }
        return names[index];
    }

    function setButtonLoading(button, loading, label) {
        if (!button) return;

        if (loading) {
            if (!button.detimRestoreContent) {
                button.detimRestoreContent = Array.from(button.childNodes);
            }

            const spinner = createElement("span", "btn-spinner");
            spinner.setAttribute("aria-hidden", "true");
            button.replaceChildren(spinner, createElement("span", "btn-loading-label", label));
            button.classList.add("is-loading");
            button.setAttribute("aria-busy", "true");
            button.disabled = true;
            return;
        }

        if (button.detimRestoreContent) {
            button.replaceChildren(...button.detimRestoreContent);
            delete button.detimRestoreContent;
        }
        button.classList.remove("is-loading");
        button.removeAttribute("aria-busy");
    }

    function lockGroupingControls() {
        const controls = document.querySelectorAll([
            "#memberForm button",
            "#memberForm textarea",
            "#memberForm select",
            ".workspace-members button",
            ".workspace-members input",
            ".workspace-members select",
            "#configForm input",
            "#configForm select",
            "#configForm textarea",
            "#configForm button",
            "#resultActions button",
            "#staleBanner button",
            "#historyList button",
            "#toastRegion button",
            "#clearHistoryBtn",
            "#resetSessionBtn",
            "#exportJsonBtn",
            "#importJsonBtn",
            "#deleteAllBtn"
        ].join(", "));

        lockedControls = new Map();
        controls.forEach((control) => {
            lockedControls.set(control, control.disabled);
            control.disabled = true;
        });
    }

    function unlockGroupingControls() {
        if (!lockedControls) return;

        lockedControls.forEach((wasDisabled, control) => {
            if (control.isConnected) control.disabled = wasDisabled;
        });
        lockedControls = null;
    }

    function buildShuffleLanes(groups, names) {
        const laneCount = Math.min(groups.length, SHUFFLE_MAX_LANES);
        const chips = [];
        const lanes = [];
        const hotIndices = [];
        const fragment = document.createDocumentFragment();

        dom.shuffleLanes.replaceChildren();
        dom.shuffleLanes.dataset.lanes = String(laneCount);
        dom.shuffleLanes.style.setProperty("--shuffle-lanes", String(laneCount));

        for (let laneIndex = 0; laneIndex < laneCount; laneIndex += 1) {
            const lane = createElement("div", "shuffle-lane");
            const head = createElement("div", "shuffle-lane__head");
            const title = createElement("span", "shuffle-lane__title");
            const merged = groups.length > laneCount && laneIndex === laneCount - 1;
            const label = merged ? `${laneIndex + 1}\u2013${groups.length}` : String(laneIndex + 1);

            title.appendChild(createElement("span", "shuffle-lane__word", "Kelompok "));
            title.appendChild(createElement("span", "shuffle-lane__short", "K"));
            title.appendChild(document.createTextNode(label));
            head.appendChild(title);

            if (!merged) {
                head.appendChild(createElement("span", "shuffle-lane__size", `${groups[laneIndex].members.length} nama`));
            }

            lane.appendChild(head);

            const laneChips = [];
            for (let slotIndex = 0; slotIndex < SHUFFLE_SLOTS; slotIndex += 1) {
                const slot = createElement("div", "shuffle-slot");
                slot.appendChild(createElement("span", "shuffle-slot__dot"));

                const name = pickShuffleName(names, "");
                const nameEl = createElement("span", "shuffle-slot__name", name);
                slot.appendChild(nameEl);
                lane.appendChild(slot);

                const entry = { slot, nameEl, name, flip: false };
                laneChips.push(entry);
                chips.push(entry);
            }

            const hotIndex = Math.floor(Math.random() * laneChips.length);
            laneChips[hotIndex].slot.classList.add("is-hot");
            lanes.push(laneChips);
            hotIndices.push(hotIndex);
            fragment.appendChild(lane);
        }

        dom.shuffleLanes.appendChild(fragment);
        return { chips, lanes, hotIndices };
    }

    function tickShuffleNames(creation) {
        const total = creation.chips.length;
        if (total === 0) return;

        const batch = Math.max(1, Math.round(total / SHUFFLE_SLOTS));
        const start = Math.floor(Math.random() * total);

        for (let step = 0; step < batch; step += 1) {
            const chip = creation.chips[(start + step) % total];
            const nextName = pickShuffleName(creation.names, chip.name);
            chip.name = nextName;
            chip.nameEl.textContent = nextName;
            chip.flip = !chip.flip;
            chip.nameEl.classList.remove("is-tick-a", "is-tick-b");
            chip.nameEl.classList.add(chip.flip ? "is-tick-a" : "is-tick-b");
        }

        creation.ticks += 1;
        if (creation.ticks % 5 === 0 && creation.lanes.length > 0) {
            const laneIndex = Math.floor(Math.random() * creation.lanes.length);
            const laneChips = creation.lanes[laneIndex];
            if (laneChips.length > 1) {
                const current = creation.hotIndices[laneIndex];
                const next = (current + 1 + Math.floor(Math.random() * (laneChips.length - 1))) % laneChips.length;
                laneChips[current].slot.classList.remove("is-hot");
                laneChips[next].slot.classList.add("is-hot");
                creation.hotIndices[laneIndex] = next;
            }
        }
    }

    function updateShuffleFrame(now) {
        const creation = groupCreation;
        if (!creation) return;

        const elapsed = Math.max(0, now - creation.startTime);
        const ratio = Math.min(elapsed / creation.duration, 1);
        const percent = Math.min(100, Math.round(ratio * 100));

        dom.shuffleProgressBar.style.width = `${ratio * 100}%`;
        dom.shufflePercent.textContent = `${percent}%`;

        if (now - creation.lastTickAt >= creation.tickGap) {
            creation.lastTickAt = now;
            tickShuffleNames(creation);

            if (ratio > 0.82) {
                creation.tickGap = 190;
            } else if (ratio > 0.58) {
                creation.tickGap = 135;
            } else {
                creation.tickGap = 95;
            }
        }

        if (ratio < 1) {
            creation.frameId = window.requestAnimationFrame(updateShuffleFrame);
        }
    }

    function createPreviousGenerationSnapshot() {
        if (state.groups.length === 0) return null;

        const activeSession = historyTools.find(state.history, state.activeSessionId);
        const source = activeSession
            ? {
                ...state,
                groupCount: activeSession.groupCount,
                groupMode: activeSession.groupMode,
                maxPerGroup: activeSession.maxPerGroup
            }
            : {
                ...state,
                groupCount: state.groups.length
            };
        return historyTools.createGenerationSnapshot(source);
    }

    function startGroupCreation(groups, groupCount, isRegenerate, previousState) {
        const loadingButton = isRegenerate ? dom.regenerateBtn : dom.generateBtn;

        if (prefersReducedMotion()) {
            groupCreation = {
                groups,
                groupCount,
                isRegenerate,
                previousState,
                loadingButton,
                frameId: null,
                finishTimer: null
            };
            finishGroupCreation();
            scrollToResults();
            return;
        }

        const names = memberTools.attendingMembers(state.members)
            .map((member) => memberTools.memberName(member))
            .filter(Boolean);
        const duration = SHUFFLE_DURATION_MS;
        const loadingLabel = isRegenerate ? "Mengacak ulang..." : "Mengacak nama...";
        const countText = `${names.length} nama`;
        const groupText = `${groupCount} kelompok`;
        const shuffle = buildShuffleLanes(groups, names);

        groupCreation = {
            groups,
            groupCount,
            isRegenerate,
            previousState,
            names,
            chips: shuffle.chips,
            lanes: shuffle.lanes,
            hotIndices: shuffle.hotIndices,
            ticks: 0,
            loadingButton,
            duration,
            startTime: performance.now(),
            lastTickAt: -Infinity,
            tickGap: 95,
            frameId: null,
            finishTimer: null
        };

        dom.shuffleKicker.textContent = isRegenerate ? "Mengacak ulang" : "Sedang mengacak";
        dom.shuffleTitle.textContent = isRegenerate
            ? `Mengacak ulang ${countText} ke dalam ${groupText}...`
            : `Mengacak ${countText} menjadi ${groupText}...`;
        dom.shuffleFoot.textContent = "Nama dipilih secara acak dan jumlah anggota tiap kelompok diseimbangkan otomatis.";
        dom.shufflePercent.textContent = "0%";
        dom.shuffleProgressBar.style.width = "0%";

        dom.shuffleStage.hidden = false;
        dom.shuffleSkipBtn.disabled = false;
        dom.resultsEmpty.hidden = true;
        dom.groupsGrid.hidden = true;
        dom.resultStatus.hidden = true;
        dom.resultHint.hidden = true;
        dom.staleBanner.hidden = true;
        dom.resultActions.hidden = state.groups.length === 0;
        dom.resultMeta.textContent = "Sedang mengacak nama dan menyusun kelompok...";
        dom.resultsSection.setAttribute("aria-busy", "true");

        lockGroupingControls();
        setButtonLoading(loadingButton, true, loadingLabel);

        dom.shuffleStatus.textContent = isRegenerate
            ? `Sedang mengacak ulang ${countText} menjadi ${groupText}. Mohon tunggu atau tekan tombol Lewati animasi.`
            : `Sedang mengacak ${countText} menjadi ${groupText}. Mohon tunggu atau tekan tombol Lewati animasi.`;

        scrollToResults();

        groupCreation.frameId = window.requestAnimationFrame(updateShuffleFrame);
        groupCreation.finishTimer = window.setTimeout(finishGroupCreation, duration + 70);
    }

    function revealGroupCards() {
        if (prefersReducedMotion()) return;

        dom.groupsGrid.querySelectorAll(".group-card").forEach((card, index) => {
            card.classList.add("is-revealing");
            card.style.setProperty("--reveal-index", String(Math.min(index, 8)));

            card.addEventListener("animationend", (event) => {
                if (event.target !== card || event.animationName !== "group-card-in") return;
                card.classList.remove("is-revealing");
                card.style.removeProperty("--reveal-index");
            });
        });
    }

    function skipGroupCreation() {
        if (!groupCreation) return;
        finishGroupCreation({ skipped: true });
    }

    function finishGroupCreation(options) {
        const creation = groupCreation;
        if (!creation) return;
        const skipped = Boolean(options && options.skipped);
        const previousState = creation.previousState || null;
        const canUndo = Boolean(previousState);

        groupCreation = null;
        window.cancelAnimationFrame(creation.frameId);
        window.clearTimeout(creation.finishTimer);

        dom.shuffleProgressBar.style.width = "100%";
        dom.shufflePercent.textContent = "100%";
        dom.shuffleStage.hidden = true;
        dom.shuffleLanes.replaceChildren();
        dom.shuffleStatus.textContent = skipped
            ? "Animasi dilewati. Kelompok sudah ditampilkan."
            : "";
        dom.resultsSection.removeAttribute("aria-busy");

        unlockGroupingControls();
        setButtonLoading(creation.loadingButton, false);

        const upsert = historyTools.upsert(state.history, state.activeSessionId, {
            members: state.members,
            groupCount: creation.groupCount,
            groupMode: state.groupMode,
            maxPerGroup: state.maxPerGroup,
            groups: creation.groups,
            options: state.options
        });

        state.groupCount = creation.groupCount;
        state.groups = creation.groups;
        state.history = upsert.history;
        state.activeSessionId = upsert.session.id;
        editingGroupIndex = null;
        editingMemberIndex = null;

        suppressGroupMemberAnimation = true;
        try {
            persist();
            renderAll();
        } finally {
            suppressGroupMemberAnimation = false;
        }
        revealGroupCards();

        if (skipped) {
            dom.resultsTitle.focus({ preventScroll: true });
        }

        resultRevision += 1;
        const revision = resultRevision;
        const message = creation.isRegenerate
            ? "Kelompok diacak ulang dan sesi diperbarui."
            : upsert.updated
                ? "Kelompok dibuat ulang dan sesi yang sama diperbarui."
                : "Kelompok berhasil dibuat dan ditambahkan ke riwayat.";
        const toastOptions = { duration: canUndo ? 8000 : undefined };

        if (canUndo && previousState) {
            toastOptions.action = {
                label: "Urungkan",
                onClick: () => {
                    if (resultRevision !== revision) {
                        notify("Hasil sudah berubah lagi sehingga tidak dapat diurungkan.", "warning");
                        return;
                    }

                    state.groups = previousState.groups;
                    state.groupCount = previousState.groupCount;
                    state.groupMode = previousState.groupMode;
                    state.maxPerGroup = previousState.maxPerGroup;
                    state.history = previousState.history;
                    state.activeSessionId = previousState.activeSessionId;
                    editingGroupIndex = null;
                    editingMemberIndex = null;
                    resultRevision += 1;
                    persist();
                    renderAll();
                    notify("Pengacakan diurungkan. Hasil sebelumnya dikembalikan.", "info");
                }
            };
        }

        notify(message, "success", toastOptions);
    }

    function generateGroups(isRegenerate) {
        if (groupCreation) return;

        if (state.members.length === 0) {
            const pending = memberTools.analyze(dom.memberInput.value, state.members);
            const message = pending.newNames.length > 0
                ? "Tambahkan nama yang masih ada di kolom input ke daftar anggota terlebih dahulu."
                : "Daftar anggota masih kosong. Tambahkan minimal satu nama.";
            showMemberError(message);
            notify(message, "error");
            return;
        }

        const pending = memberTools.analyze(dom.memberInput.value, state.members);
        if (pending.newNames.length > 0) {
            const message = `Masih ada ${pending.newNames.length} nama di kolom input yang belum masuk daftar anggota. Tambahkan dulu agar nama tersebut ikut terbagi.`;
            showMemberError(message);
            notify(message, "warning");
            return;
        }

        const attending = memberTools.attendingMembers(state.members);
        if (attending.length === 0) {
            const message = "Semua anggota ditandai tidak hadir. Tandai minimal satu anggota hadir untuk membuat kelompok.";
            notify(message, "error");
            return;
        }

        let groupCount;
        let nextMaxPerGroup = state.maxPerGroup;
        if (state.groupMode === "perGroup") {
            const sizeResult = grouping.validateMaxPerGroup(dom.groupCountInput.value, attending.length);
            if (!sizeResult.ok) {
                showGroupError(sizeResult.message);
                notify(sizeResult.message, "error");
                return;
            }
            nextMaxPerGroup = sizeResult.value;
            groupCount = grouping.groupCountForMaxPerGroup(attending.length, nextMaxPerGroup);
        } else {
            const countResult = grouping.validateGroupCount(dom.groupCountInput.value, attending.length);
            if (!countResult.ok) {
                showGroupError(countResult.message);
                notify(countResult.message, "error");
                return;
            }
            groupCount = countResult.value;
        }

        const preservedNames = state.groups.length === groupCount
            ? state.groups.map((group) => group.name)
            : null;
        const activeSession = historyTools.find(state.history, state.activeSessionId);
        const willUpdateActive = Boolean(
            activeSession && historyTools.sameRoster(activeSession, state.members, groupCount)
        );
        const attendingKeys = new Set(attending.map((member) => memberTools.nameKey(member)));
        const previousHistory = state.history.filter((session) => (
            !(willUpdateActive && session.id === state.activeSessionId)
        ));
        const pairCounts = grouping.generatePairCounts(previousHistory, attendingKeys);
        const generationOptions = {
            avoidRepeatedPairs: state.options.avoidRepeatedPairs === true,
            rules: state.options.rules,
            pairCounts,
            leaders: state.options.leaders === true,
            topics: state.options.topics === true,
            customTopics: grouping.normalizeTopics(state.options.customTopics)
        };

        let groups;
        try {
            groups = grouping.createGroups(attending, groupCount, generationOptions).map((group, index) => ({
                ...group,
                name: preservedNames ? preservedNames[index] : group.name
            }));
        } catch (error) {
            const message = error && error.message ? error.message : "Kelompok gagal dibuat.";
            if (/^Aturan/.test(message)) {
                dom.advancedOptions.open = true;
                showRuleError(message);
                const focusTarget = dom.addRuleBtn.disabled ? dom.advancedOptions.querySelector("summary") : dom.addRuleBtn;
                if (focusTarget) focusTarget.focus();
            }
            notify(message, "error");
            return;
        }

        const previousState = createPreviousGenerationSnapshot();
        if (state.groupMode === "perGroup") state.maxPerGroup = nextMaxPerGroup;
        state.groupCount = groupCount;
        startGroupCreation(groups, groupCount, Boolean(isRegenerate), previousState);
    }

    async function copyAllResults() {
        if (state.groups.length === 0) {
            notify("Belum ada hasil untuk disalin.", "error");
            return;
        }

        const result = await exporter.copyText(exporter.formatAll(state.groups, getExportMeta()));
        if (result.ok) {
            notify("Semua kelompok disalin ke clipboard.", "success");
        } else {
            notify("Tidak dapat menyalin. Periksa izin clipboard di browser Anda.", "error");
        }
    }

    async function shareAllResults() {
        if (state.groups.length === 0) {
            notify("Belum ada hasil untuk dibagikan.", "error");
            return;
        }

        const result = await exporter.shareText(
            exporter.formatAll(state.groups, getExportMeta()),
            "DeTim | Hasil Kelompok"
        );

        if (result.ok) {
            if (result.method === "share") {
                notify("Hasil kelompok dibagikan.", "success");
            } else {
                notify(
                    result.fallback
                        ? "Berbagi tidak tersedia. Semua kelompok disalin ke clipboard."
                        : "Semua kelompok disalin ke clipboard.",
                    "success"
                );
            }
        } else if (result.code === "cancelled") {
            notify("Berbagi dibatalkan.", "info");
        } else {
            notify("Tidak dapat membagikan atau menyalin. Periksa izin clipboard di browser Anda.", "error");
        }
    }

    async function copyGroup(index) {
        const group = state.groups[index];
        if (!group) {
            notify("Kelompok tidak ditemukan.", "error");
            return;
        }

        const result = await exporter.copyText(exporter.formatGroup(group));
        if (result.ok) {
            notify(`${group.name} disalin ke clipboard.`, "success");
        } else {
            notify("Tidak dapat menyalin. Periksa izin clipboard di browser Anda.", "error");
        }
    }

    function downloadResults() {
        if (state.groups.length === 0) {
            notify("Belum ada hasil untuk diunduh.", "error");
            return;
        }

        const result = exporter.downloadTxt(state.groups, getExportMeta());
        if (result.ok) {
            notify(`File ${result.filename} diunduh.`, "success");
        } else {
            notify("File TXT gagal dibuat. Coba lagi atau gunakan fitur salin.", "error");
        }
    }

    function printResults() {
        if (state.groups.length === 0) {
            notify("Belum ada hasil untuk dicetak.", "error");
            return;
        }

        const result = exporter.printResults(state.groups, getExportMeta());
        if (!result.ok) {
            notify("Jendela cetak tidak dapat dibuka.", "error");
        }
    }

    function exportJsonData() {
        if (groupCreation) return;

        const content = storage.serialize(state);
        if (!content) {
            notify("Data DeTim tidak dapat diekspor karena strukturnya tidak valid.", "error");
            return;
        }

        const result = exporter.downloadJson(content);
        if (result.ok) {
            notify(`Cadangan data ${result.filename} diunduh.`, "success");
        } else {
            notify("File JSON gagal dibuat. Coba lagi.", "error");
        }
    }

    function readFileText(file) {
        if (file && typeof file.text === "function") {
            return file.text();
        }

        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ""));
            reader.onerror = () => reject(reader.error || new Error("read"));
            reader.readAsText(file);
        });
    }

    async function importJsonFile(file) {
        if (!file || groupCreation) return;

        if (file.size > MAX_IMPORT_FILE_SIZE) {
            notify("Ukuran file JSON terlalu besar. Maksimal 5 MB.", "error");
            return;
        }

        let text;
        try {
            text = await readFileText(file);
        } catch (error) {
            notify("File JSON tidak dapat dibaca. Coba pilih ulang file.", "error");
            return;
        }

        const parsed = storage.parseImport(text);
        if (!parsed.ok) {
            notify(parsed.error, "error", { duration: 8000 });
            return;
        }

        if (groupCreation) return;

        const imported = parsed.data;
        const memberCount = imported.members.length;
        const historyCount = imported.history.length;
        const summary = `${memberCount} anggota dan ${historyCount} sesi riwayat`;
        const confirmed = await confirmAction({
            title: "Impor data JSON?",
            message: `Data saat ini akan ditimpa dengan cadangan berisi ${summary}, daftar kelas tersimpan, hasil kelompok, opsi lanjutan, dan tema. Tindakan ini tidak dapat dibatalkan.`,
            confirmLabel: "Impor dan timpa",
            tone: "danger"
        });
        if (!confirmed) {
            notify("Impor data dibatalkan.", "info");
            return;
        }

        state = imported;
        editingMemberIndex = null;
        editingGroupIndex = null;
        dom.memberInput.value = "";
        dom.memberGenderInput.value = "";
        dom.printView.replaceChildren();
        clearMemberError();
        clearGroupError();
        clearSavedClassError();
        readWarning = null;
        lastStorageCode = null;
        storageIssue = null;
        applyTheme(state.settings.theme);

        const saved = persist();
        suppressGroupMemberAnimation = true;
        try {
            renderAll();
        } finally {
            suppressGroupMemberAnimation = false;
        }
        revealGroupCards();

        if (saved) {
            notify(`Data JSON diimpor: ${summary}.`, "success");
        } else {
            notify("Data JSON dimuat di tampilan, tetapi gagal disimpan ke perangkat ini.", "warning");
        }
    }

    async function clearMembers() {
        if (state.members.length === 0) return;

        const confirmed = await confirmAction({
            title: "Hapus semua anggota?",
            message: "Seluruh nama di daftar anggota akan dihapus. Hasil kelompok yang sudah dibuat akan ditandai kedaluwarsa.",
            confirmLabel: "Hapus semua"
        });
        if (!confirmed) return;

        state.members = [];
        state.groupCount = 2;
        normalizeStateOptions();
        editingMemberIndex = null;
        persist();
        renderAll();
        notify("Semua anggota dihapus.", "success");
    }

    function clearSavedClassError() {
        dom.savedClassError.hidden = true;
        dom.savedClassError.textContent = "";
        dom.savedClassNameInput.classList.remove("is-invalid");
        dom.savedClassNameInput.removeAttribute("aria-invalid");
    }

    function showSavedClassError(message) {
        dom.savedClassError.textContent = message;
        dom.savedClassError.hidden = false;
        dom.savedClassNameInput.classList.add("is-invalid");
        dom.savedClassNameInput.setAttribute("aria-invalid", "true");
    }

    function handleSaveClassSubmit(event) {
        event.preventDefault();
        const result = classesTools.save(
            state.savedClasses,
            dom.savedClassNameInput.value,
            state.members
        );

        if (!result.ok) {
            showSavedClassError(result.message);
            notify(result.message, "error");
            dom.savedClassNameInput.focus();
            return;
        }

        state.savedClasses = result.savedClasses;
        dom.savedClassNameInput.value = "";
        clearSavedClassError();
        persist();
        renderSavedClasses();
        dom.savedClassesStatus.textContent = `Daftar kelas "${result.savedClass.name}" disimpan.`;
        notify(`Daftar kelas "${result.savedClass.name}" disimpan.`, "success");
        dom.savedClassNameInput.focus();
    }

    function loadSavedClass(classId) {
        const entry = classesTools.find(state.savedClasses, classId);
        if (!entry) {
            notify("Daftar kelas tidak ditemukan.", "error");
            return;
        }

        state.members = entry.members.map((member) => memberTools.copyMember(member));
        normalizeGroupCount();
        normalizeStateOptions();
        editingMemberIndex = null;
        dom.memberInput.value = "";
        clearMemberError();
        persist();
        renderAll();
        dom.savedClassesStatus.textContent = `Daftar kelas "${entry.name}" dimuat: ${memberLabel(entry.members.length)}.`;
        notify(`Daftar kelas "${entry.name}" dimuat: ${memberLabel(entry.members.length)}.`, "success");
    }

    async function deleteSavedClass(classId) {
        const entry = classesTools.find(state.savedClasses, classId);
        if (!entry) {
            notify("Daftar kelas tidak ditemukan.", "error");
            return;
        }

        const confirmed = await confirmAction({
            title: "Hapus daftar kelas?",
            message: `Daftar kelas "${entry.name}" (${memberLabel(entry.members.length)}) akan dihapus dari daftar tersimpan.`,
            confirmLabel: "Hapus daftar"
        });
        if (!confirmed) return;

        state.savedClasses = classesTools.remove(state.savedClasses, classId);
        persist();
        renderSavedClasses();
        dom.savedClassesStatus.textContent = `Daftar kelas "${entry.name}" dihapus.`;
        notify(`Daftar kelas "${entry.name}" dihapus.`, "success");

        const nextButton = dom.savedClassesList.querySelector("button");
        if (nextButton) nextButton.focus();
        else dom.savedClassNameInput.focus();
    }

    function handleSavedClassesClick(event) {
        const button = event.target.closest("button[data-action]");
        if (!button || !dom.savedClassesList.contains(button)) return;

        const classId = button.dataset.classId;
        if (button.dataset.action === "load-class") {
            loadSavedClass(classId);
        } else if (button.dataset.action === "delete-class") {
            deleteSavedClass(classId);
        }
    }

    function handleCustomTopicsInput() {
        const customTopics = grouping.normalizeTopics(dom.customTopicsInput.value);
        state.options = grouping.normalizeOptions({
            ...state.options,
            customTopics
        }, state.members);
        persist();
        updateResultStaleness();
    }

    async function deleteSession(sessionId) {
        const session = historyTools.find(state.history, sessionId);
        if (!session) return;

        const isActive = session.id === state.activeSessionId;
        const confirmed = await confirmAction({
            title: "Hapus sesi ini?",
            message: isActive
                ? "Sesi ini sedang ditampilkan. Hasil kelompok tetap tersedia, tetapi sesi tidak lagi tersimpan di riwayat."
                : `${session.name} akan dihapus dari riwayat.`,
            confirmLabel: "Hapus sesi"
        });
        if (!confirmed) return;

        state.history = historyTools.remove(state.history, sessionId);
        if (isActive) state.activeSessionId = null;
        persist();
        renderAll();
        notify("Sesi riwayat dihapus.", "success");
    }

    async function clearHistory() {
        if (state.history.length === 0) return;

        const active = historyTools.find(state.history, state.activeSessionId);
        const confirmed = await confirmAction({
            title: "Hapus semua riwayat?",
            message: active
                ? "Seluruh sesi tersimpan akan dihapus. Hasil yang sedang ditampilkan tetap ada, tetapi tidak lagi tercatat di riwayat."
                : "Seluruh sesi tersimpan akan dihapus dari perangkat ini.",
            confirmLabel: "Hapus riwayat"
        });
        if (!confirmed) return;

        state.history = [];
        state.activeSessionId = null;
        persist();
        renderAll();
        notify("Semua riwayat dihapus.", "success");
    }

    function openSession(sessionId) {
        const session = historyTools.find(state.history, sessionId);
        if (!session) {
            notify("Sesi tidak ditemukan.", "error");
            return;
        }

        state.members = session.members.map((member) => memberTools.copyMember(member));
        state.groupCount = session.groupCount;
        state.groupMode = session.groupMode === "perGroup" ? "perGroup" : "count";
        state.maxPerGroup = Number.isInteger(session.maxPerGroup) && session.maxPerGroup >= 1
            ? session.maxPerGroup
            : (storage.DEFAULT_MAX_PER_GROUP || 5);
        normalizeGroupCount();
        state.options = grouping.normalizeOptions(session.options, state.members);
        state.groups = session.groups.map((group) => {
            const copy = {
                id: group.id,
                name: group.name,
                members: group.members.map((member) => memberTools.copyMember(member))
            };
            if (typeof group.leader === "string" && group.leader.trim()) {
                copy.leader = group.leader.trim();
            }
            if (typeof group.topic === "string" && group.topic.trim()) {
                copy.topic = group.topic.trim();
            }
            return copy;
        });
        state.activeSessionId = session.id;
        const needsLeaderRepair = state.options.leaders && state.groups.some((group) => {
            const leaderKey = typeof group.leader === "string" ? memberTools.nameKey(group.leader) : "";
            return !leaderKey || !group.members.some((member) => memberTools.nameKey(member) === leaderKey);
        });
        if (needsLeaderRepair) {
            state.groups = ensureGroupLeaders(state.groups);
            syncActiveSessionGroups(state.groups);
        }
        editingMemberIndex = null;
        editingGroupIndex = null;
        dom.memberInput.value = "";
        dom.memberGenderInput.value = "";
        clearMemberError();
        persist();
        suppressGroupMemberAnimation = true;
        try {
            renderAll();
        } finally {
            suppressGroupMemberAnimation = false;
        }
        revealGroupCards();
        scrollToResults();
        notify(`${session.name} dibuka.`, "success");
    }

    async function resetSession() {
        const confirmed = await confirmAction({
            title: "Reset sesi saat ini?",
            message: "Daftar anggota, hasil kelompok, jumlah kelompok, mode pembagian, dan opsi lanjutan akan dikosongkan. Riwayat, daftar kelas tersimpan, dan tema tetap disimpan.",
            confirmLabel: "Reset sesi",
            tone: "primary"
        });
        if (!confirmed) return;

        state.members = [];
        state.groups = [];
        state.groupCount = 2;
        state.groupMode = "count";
        state.maxPerGroup = storage.DEFAULT_MAX_PER_GROUP || 5;
        state.activeSessionId = null;
        state.options = grouping.defaultOptions();
        editingMemberIndex = null;
        editingGroupIndex = null;
        dom.memberInput.value = "";
        dom.memberGenderInput.value = "";
        clearMemberError();
        clearGroupError();
        clearSavedClassError();
        persist();
        renderAll();
        notify("Sesi saat ini direset.", "success");
    }

    async function deleteAllData() {
        const confirmed = await confirmAction({
            title: "Hapus semua data DeTim?",
            message: "Daftar anggota, daftar kelas tersimpan, hasil, riwayat, dan preferensi tema akan dihapus dari perangkat ini. Tindakan ini tidak dapat dibatalkan.",
            confirmLabel: "Hapus semua data"
        });
        if (!confirmed) return;

        const removal = storage.remove();

        state = storage.createDefault();
        editingMemberIndex = null;
        editingGroupIndex = null;
        dom.memberInput.value = "";
        dom.memberGenderInput.value = "";
        dom.printView.replaceChildren();
        clearMemberError();
        clearGroupError();
        clearSavedClassError();
        applyTheme("light", false);
        readWarning = null;
        lastStorageCode = null;
        storageIssue = storage.isAvailable() ? null : "unavailable";
        renderAll();

        if (removal.ok) {
            notify("Semua data DeTim dihapus dari perangkat ini.", "success");
        } else if (removal.code === "unavailable") {
            notify("Data sesi dihapus dari tampilan. Penyimpanan lokal tidak tersedia, jadi tidak ada data tersimpan yang dapat dihapus.", "warning");
        } else {
            notify("Data di perangkat tidak dapat dihapus sepenuhnya. Muat ulang halaman lalu coba lagi.", "error");
        }
    }

    function getPresentationSteps(groups) {
        const steps = [];
        groups.forEach((group, groupIndex) => {
            steps.push({ type: "group", groupIndex });
            group.members.forEach((member, memberIndex) => {
                steps.push({ type: "member", groupIndex, memberIndex });
            });
        });
        return steps;
    }

    function buildPresentationGroup(group, groupIndex, animate) {
        const card = createElement("article", `presentation-group${animate ? " is-entering" : ""}`);
        card.dataset.groupIndex = String(groupIndex);

        const head = createElement("header", "presentation-group__head");
        head.appendChild(createElement("span", "group-index", String(groupIndex + 1).padStart(2, "0")));

        const heading = createElement("div", "group-heading");
        heading.appendChild(createElement("h3", "group-name", group.name));
        const counts = genderSummary(group.members);
        const countText = counts
            ? `${memberLabel(group.members.length)} · ${counts}`
            : memberLabel(group.members.length);
        heading.appendChild(createElement("p", "group-count", countText));

        const topicText = typeof group.topic === "string" ? group.topic.trim() : "";
        if (topicText) {
            const topic = createElement("p", "group-topic");
            topic.appendChild(createElement("span", "group-topic__label", "Topik"));
            topic.appendChild(createElement("span", "group-topic__text", topicText));
            heading.appendChild(topic);
        }
        head.appendChild(heading);

        const list = createElement("ol", "presentation-members");
        list.setAttribute("aria-label", `Anggota ${group.name}`);
        const empty = createElement(
            "p",
            "presentation-empty",
            "Tekan Berikutnya atau tombol panah kanan untuk membuka anggota satu per satu."
        );

        card.append(head, empty, list);
        dom.presentationStage.replaceChildren(card);
    }

    function createPresentationMember(group, memberIndex, animate) {
        const member = group.members[memberIndex];
        const item = createElement("li", `presentation-member${animate ? " is-entering" : ""}`);
        item.dataset.memberIndex = String(memberIndex);

        item.appendChild(createElement(
            "span",
            "presentation-member__index",
            String(memberIndex + 1).padStart(2, "0")
        ));
        item.appendChild(createElement("span", "presentation-member__name", memberTools.memberName(member)));

        const badges = createElement("span", "presentation-member__badges");
        const leaderKey = typeof group.leader === "string" ? memberTools.nameKey(group.leader) : "";
        const isLeader = Boolean(leaderKey) && memberTools.nameKey(member) === leaderKey;
        if (isLeader) {
            const leaderBadge = createElement("span", "leader-badge", "Ketua");
            leaderBadge.title = "Ketua kelompok";
            badges.appendChild(leaderBadge);
        }
        const badge = genderBadge(memberTools.memberGender(member));
        if (badge) badges.appendChild(badge);
        if (badges.childNodes.length > 0) item.appendChild(badges);

        return item;
    }

    function triggerPresentationConfetti() {
        if (!presentation || presentation.confettiFired) return;
        presentation.confettiFired = true;
        if (prefersReducedMotion()) return;

        const palette = ["#930031", "#FFA500", "#FFF2A7", "#C93A63", "#F7D154"];
        const fragment = document.createDocumentFragment();

        for (let index = 0; index < CONFETTI_PIECE_COUNT; index += 1) {
            const piece = createElement("span", `confetti-piece${index % 3 === 0 ? " confetti-piece--round" : ""}`);
            const width = 6 + Math.random() * 6;
            piece.style.left = `${8 + Math.random() * 84}%`;
            piece.style.width = `${width}px`;
            piece.style.height = `${width * (0.45 + Math.random() * 0.8)}px`;
            piece.style.backgroundColor = palette[index % palette.length];
            piece.style.setProperty("--confetti-drift", `${Math.round((Math.random() - 0.5) * 220)}px`);
            piece.style.setProperty("--confetti-spin", `${Math.round(360 + Math.random() * 720)}deg`);
            piece.style.setProperty("--confetti-delay", `${Math.round(Math.random() * 320)}ms`);
            piece.style.setProperty("--confetti-duration", `${Math.round(1500 + Math.random() * 900)}ms`);
            fragment.appendChild(piece);
        }

        dom.confettiLayer.replaceChildren(fragment);
        presentation.confettiTimer = window.setTimeout(() => {
            if (presentation) presentation.confettiTimer = 0;
            dom.confettiLayer.replaceChildren();
        }, 3400);
    }

    function renderPresentation(direction) {
        if (!presentation) return;

        const { steps, cursor } = presentation;
        const step = steps[cursor];
        const groups = state.groups;
        const group = step ? groups[step.groupIndex] : null;
        if (!step || !group) return;

        const visibleCount = step.type === "member" ? step.memberIndex + 1 : 0;
        const totalSteps = steps.length;
        const atStart = cursor === 0;
        const atEnd = cursor === totalSteps - 1;
        const progress = Math.round(((cursor + 1) / totalSteps) * 100);

        dom.presentationProgress.textContent = `Kelompok ${step.groupIndex + 1} dari ${groups.length} · ${visibleCount} dari ${group.members.length} anggota`;
        dom.presentationProgressBar.style.width = `${progress}%`;

        const focusedElement = document.activeElement;
        dom.presentationPrevBtn.disabled = atStart;
        dom.presentationNextBtn.disabled = atEnd;
        if (
            (atStart && focusedElement === dom.presentationPrevBtn)
            || (atEnd && focusedElement === dom.presentationNextBtn)
        ) {
            dom.presentationTitle.focus({ preventScroll: true });
        }

        dom.presentationNextLabel.textContent = atEnd ? "Selesai" : "Berikutnya";
        dom.presentationNextBtn.setAttribute(
            "aria-label",
            atEnd ? "Semua kelompok sudah terbuka" : "Buka berikutnya"
        );

        const animate = direction > 0 && !prefersReducedMotion();
        if (presentation.renderedGroupIndex !== step.groupIndex) {
            buildPresentationGroup(group, step.groupIndex, animate);
            presentation.renderedGroupIndex = step.groupIndex;
        }

        const list = dom.presentationStage.querySelector(".presentation-members");
        if (list) {
            while (list.children.length > visibleCount) {
                list.lastElementChild.remove();
            }
            for (let index = list.children.length; index < visibleCount; index += 1) {
                const isNewest = index === visibleCount - 1;
                list.appendChild(createPresentationMember(group, index, animate && isNewest));
            }
        }

        const empty = dom.presentationStage.querySelector(".presentation-empty");
        if (empty) empty.hidden = visibleCount > 0;

        let message;
        if (step.type === "group") {
            const topicText = typeof group.topic === "string" ? group.topic.trim() : "";
            message = `${group.name} dibuka. ${group.members.length} anggota${topicText ? `, topik ${topicText}` : ""}.`;
        } else {
            const member = group.members[step.memberIndex];
            const leaderKey = typeof group.leader === "string" ? memberTools.nameKey(group.leader) : "";
            const isLeader = Boolean(leaderKey) && memberTools.nameKey(member) === leaderKey;
            message = `${memberTools.memberName(member)} ditampilkan${isLeader ? " sebagai ketua" : ""}. Anggota ${step.memberIndex + 1} dari ${group.members.length} di ${group.name}.`;
        }
        if (atEnd) message += " Semua kelompok sudah terbuka.";
        dom.presentationStatus.textContent = message;

        if (atEnd) triggerPresentationConfetti();
    }

    function goToPresentationStep(index, direction) {
        if (!presentation) return;
        const clamped = Math.min(Math.max(index, 0), presentation.steps.length - 1);
        if (clamped === presentation.cursor) return;
        const previous = presentation.cursor;
        presentation.cursor = clamped;
        renderPresentation(direction !== undefined ? direction : (clamped > previous ? 1 : -1));
    }

    function movePresentation(delta) {
        if (!presentation) return;
        goToPresentationStep(presentation.cursor + delta, delta > 0 ? 1 : -1);
    }

    function openPresentation() {
        if (groupCreation) return;
        if (state.groups.length === 0) {
            notify("Belum ada kelompok untuk dipresentasikan.", "error");
            return;
        }
        if (presentation) return;

        const steps = getPresentationSteps(state.groups);
        if (steps.length === 0) return;

        presentation = {
            steps,
            cursor: 0,
            renderedGroupIndex: -1,
            confettiFired: false,
            confettiTimer: 0,
            previousFocus: document.activeElement instanceof HTMLElement && document.activeElement !== document.body
                ? document.activeElement
                : dom.presentBtn
        };

        dom.presentationStage.replaceChildren();
        dom.confettiLayer.replaceChildren();
        dom.presentationDialog.returnValue = "";

        const canModal = typeof dom.presentationDialog.showModal === "function";
        if (canModal) {
            if (!dom.presentationDialog.open) dom.presentationDialog.showModal();
        } else {
            dom.presentationDialog.setAttribute("open", "");
        }

        renderPresentation(0);
        dom.presentationTitle.focus({ preventScroll: true });
    }

    function handlePresentationClosed() {
        if (!presentation) return;

        const previousFocus = presentation.previousFocus;
        window.clearTimeout(presentation.confettiTimer);
        presentation = null;

        dom.presentationStage.replaceChildren();
        dom.confettiLayer.replaceChildren();
        dom.presentationStatus.textContent = "";
        dom.presentationDialog.removeAttribute("open");

        if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === "function") {
            previousFocus.focus({ preventScroll: true });
        } else if (dom.presentBtn && dom.presentBtn.isConnected && !dom.presentBtn.disabled) {
            dom.presentBtn.focus({ preventScroll: true });
        }
    }

    function closePresentation() {
        if (!presentation) return;
        const dialog = dom.presentationDialog;

        if (typeof dialog.close === "function") {
            if (dialog.open) dialog.close();
            handlePresentationClosed();
        } else {
            dialog.removeAttribute("open");
            handlePresentationClosed();
        }
    }

    function handlePresentationKeydown(event) {
        if (!presentation) return;

        if (event.key === "ArrowRight" || event.key === "PageDown") {
            event.preventDefault();
            movePresentation(1);
        } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
            event.preventDefault();
            movePresentation(-1);
        } else if (event.key === "Home") {
            event.preventDefault();
            goToPresentationStep(0, -1);
        } else if (event.key === "End") {
            event.preventDefault();
            goToPresentationStep(presentation.steps.length - 1, 1);
        } else if (event.key === "Escape") {
            event.preventDefault();
            closePresentation();
        }
    }

    function handlePresentationDialogClick(event) {
        if (event.target === dom.presentationDialog) closePresentation();
    }

    function registerServiceWorker() {
        if (!("serviceWorker" in navigator)) return;
        const protocol = window.location && window.location.protocol;
        if (protocol !== "http:" && protocol !== "https:") return;

        const register = () => {
            try {
                navigator.serviceWorker.register("./sw.js").catch(() => {});
            } catch (error) {
                // Mode offline tidak tersedia di browser ini; aplikasi tetap berjalan normal.
            }
        };

        if (document.readyState === "complete") {
            register();
        } else {
            window.addEventListener("load", register, { once: true });
        }
    }

    function handleOptionToggle() {
        state.options = grouping.normalizeOptions({
            ...state.options,
            avoidRepeatedPairs: dom.avoidPairsOption.checked,
            leaders: dom.leaderOption.checked,
            topics: dom.topicOption.checked
        }, state.members);
        clearRuleError();
        persist();
        updateResultStaleness();
    }

    function handleAddRule() {
        clearRuleError();
        const result = grouping.addRule(
            state.options.rules,
            dom.ruleKind.value,
            dom.ruleMemberA.value,
            dom.ruleMemberB.value,
            state.members
        );

        if (!result.ok) {
            showRuleError(result.message);
            return;
        }

        state.options = grouping.normalizeOptions({ ...state.options, rules: result.rules }, state.members);
        persist();
        renderAdvancedOptions();
        updateResultStaleness();
        dom.rulesStatus.textContent = "Aturan pasangan ditambahkan.";
    }

    function handleRemoveRule(kind, index) {
        const nextRules = grouping.removeRule(state.options.rules, kind, index);
        state.options = grouping.normalizeOptions({ ...state.options, rules: nextRules }, state.members);
        persist();
        renderAdvancedOptions();
        updateResultStaleness();
        dom.rulesStatus.textContent = "Aturan pasangan dihapus.";

        const focusTarget = dom.addRuleBtn.disabled ? dom.advancedOptions.querySelector("summary") : dom.addRuleBtn;
        if (focusTarget) focusTarget.focus();
    }

    function handleRulesClick(event) {
        const button = event.target.closest("button[data-rule-kind]");
        if (!button || !dom.rulesList.contains(button)) return;
        handleRemoveRule(button.dataset.ruleKind, Number(button.dataset.ruleIndex));
    }

    function handleMembersClick(event) {
        const button = event.target.closest("[data-action]");
        if (!button || !dom.membersList.contains(button)) return;

        const index = Number(button.dataset.index);
        const action = button.dataset.action;

        if (action === "edit-member") {
            editingMemberIndex = index;
            renderMembers();
        } else if (action === "toggle-absent") {
            toggleMemberAbsent(index);
        } else if (action === "cancel-edit-member") {
            editingMemberIndex = null;
            renderMembers();
            focusMemberAction(index, "edit-member");
        } else if (action === "delete-member") {
            deleteMember(index);
        }
    }

    function handleMembersSubmit(event) {
        const form = event.target.closest("form[data-edit-member]");
        if (!form) return;
        event.preventDefault();

        const index = Number(form.dataset.editMember);
        const input = form.querySelector(".inline-input");
        const select = form.querySelector(".inline-select");
        saveMemberEdit(index, input ? input.value : "", select ? select.value : undefined);
    }

    function handleGroupsClick(event) {
        const button = event.target.closest("[data-action]");
        if (!button || !dom.groupsGrid.contains(button)) return;

        const index = Number(button.dataset.index);
        const action = button.dataset.action;

        if (action === "copy-group") {
            copyGroup(index);
        } else if (action === "edit-group") {
            editingGroupIndex = index;
            renderResults();
        } else if (action === "cancel-rename-group") {
            editingGroupIndex = null;
            renderResults();
            focusGroupEdit(index);
        }
    }

    function handleGroupsSubmit(event) {
        const form = event.target.closest("form[data-rename-group]");
        if (!form) return;
        event.preventDefault();

        const index = Number(form.dataset.renameGroup);
        const input = form.querySelector(".inline-input");
        saveGroupName(index, input ? input.value : "");
    }

    function eventTargetElement(event) {
        if (event.target instanceof Element) return event.target;
        return event.target && event.target.parentElement ? event.target.parentElement : null;
    }

    function resolveDropTarget(element, clientY, card) {
        const groupIndex = Number(card.dataset.groupIndex);
        const group = state.groups[groupIndex];
        if (!group) return null;

        const memberItem = element ? element.closest(".group-member") : null;

        if (memberItem && card.contains(memberItem)) {
            const memberIndex = Number(memberItem.dataset.memberIndex);
            const rect = memberItem.getBoundingClientRect();
            const after = clientY >= rect.top + rect.height / 2;

            return {
                groupIndex,
                insertIndex: memberIndex + (after ? 1 : 0),
                memberItem,
                after
            };
        }

        return {
            groupIndex,
            insertIndex: group.members.length,
            memberItem: null,
            after: false
        };
    }

    function clearDropHighlight() {
        dom.groupsGrid.querySelectorAll(".is-drop-target, .is-drop-before, .is-drop-after").forEach((element) => {
            element.classList.remove("is-drop-target", "is-drop-before", "is-drop-after");
        });
    }

    function resetDragState() {
        dragState = null;
        dom.groupsGrid.classList.remove("is-dragging-member");
        dom.groupsGrid.querySelectorAll(".is-dragging, .is-drop-target, .is-drop-before, .is-drop-after").forEach((element) => {
            element.classList.remove("is-dragging", "is-drop-target", "is-drop-before", "is-drop-after");
        });
    }

    function highlightDropTarget(card, target, actionable) {
        clearDropHighlight();
        if (!actionable) return;

        card.classList.add("is-drop-target");
        if (target.memberItem) {
            target.memberItem.classList.add(target.after ? "is-drop-after" : "is-drop-before");
        }
    }

    function handleGroupsDragStart(event) {
        const element = eventTargetElement(event);
        const item = element ? element.closest(".group-member") : null;
        if (!item || !dom.groupsGrid.contains(item)) return;

        const groupIndex = Number(item.dataset.groupIndex);
        const memberIndex = Number(item.dataset.memberIndex);
        const group = state.groups[groupIndex];
        const member = group ? group.members[memberIndex] : null;
        if (!member) return;

        dragState = { groupIndex, memberIndex };
        dom.groupsGrid.classList.add("is-dragging-member");

        if (event.dataTransfer) {
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("text/plain", memberTools.memberName(member));
        }

        const draggedItem = item;
        window.requestAnimationFrame(() => {
            if (dragState && draggedItem.isConnected) draggedItem.classList.add("is-dragging");
        });
    }

    function handleGroupsDragOver(event) {
        if (!dragState) return;

        const element = eventTargetElement(event);
        const card = element ? element.closest(".group-card") : null;

        if (!card || !dom.groupsGrid.contains(card)) {
            clearDropHighlight();
            return;
        }

        const target = resolveDropTarget(element, event.clientY, card);
        if (!target) return;

        const result = grouping.moveMember(
            state.groups,
            dragState.groupIndex,
            dragState.memberIndex,
            target.groupIndex,
            target.insertIndex
        );
        const actionable = result.ok && result.changed;

        event.preventDefault();
        if (event.dataTransfer) {
            event.dataTransfer.dropEffect = actionable ? "move" : "none";
        }
        highlightDropTarget(card, target, actionable);
    }

    function handleGroupsDragLeave(event) {
        if (!dragState) return;
        const related = event.relatedTarget;
        if (related instanceof Node && dom.groupsGrid.contains(related)) return;
        clearDropHighlight();
    }

    function handleGroupsDrop(event) {
        if (!dragState) return;

        const element = eventTargetElement(event);
        const card = element ? element.closest(".group-card") : null;
        if (!card || !dom.groupsGrid.contains(card)) {
            resetDragState();
            return;
        }

        event.preventDefault();

        const source = dragState;
        const target = resolveDropTarget(element, event.clientY, card);
        resetDragState();

        if (!target) return;
        moveGroupMember(source.groupIndex, source.memberIndex, target.groupIndex, target.insertIndex, false);
    }

    function handleGroupsDragEnd() {
        if (dragState) resetDragState();
    }

    function createTouchGhost(item) {
        const rect = item.getBoundingClientRect();
        const ghost = item.cloneNode(true);
        ghost.classList.remove("is-dragging", "is-drop-before", "is-drop-after");
        ghost.classList.add("group-member--ghost");
        ghost.removeAttribute("draggable");
        ghost.removeAttribute("tabindex");
        ghost.removeAttribute("data-group-index");
        ghost.removeAttribute("data-member-index");
        ghost.setAttribute("aria-hidden", "true");
        ghost.style.width = `${rect.width}px`;
        document.body.appendChild(ghost);
        return ghost;
    }

    function updateTouchGhost() {
        if (!touchDrag || !touchDrag.ghost) return;
        touchDrag.ghost.style.left = `${touchDrag.pointX}px`;
        touchDrag.ghost.style.top = `${touchDrag.pointY - 24}px`;
    }

    function findTouchDropTarget() {
        const under = document.elementFromPoint(touchDrag.pointX, touchDrag.pointY);
        const card = under && under.closest ? under.closest(".group-card") : null;
        if (!card || !dom.groupsGrid.contains(card)) return null;

        const target = resolveDropTarget(under, touchDrag.pointY, card);
        return target ? { card, target } : null;
    }

    function updateTouchDropTarget() {
        if (!touchDrag || !touchDrag.ghost) return;

        const found = findTouchDropTarget();
        touchDrag.dropTarget = found ? found.target : null;

        if (!found) {
            clearDropHighlight();
            return;
        }

        const result = grouping.moveMember(
            state.groups,
            touchDrag.groupIndex,
            touchDrag.memberIndex,
            found.target.groupIndex,
            found.target.insertIndex
        );
        highlightDropTarget(found.card, found.target, result.ok && result.changed);
    }

    function stopTouchScrollLoop() {
        if (touchDrag && touchDrag.scrollFrame !== null) {
            window.cancelAnimationFrame(touchDrag.scrollFrame);
            touchDrag.scrollFrame = null;
        }
    }

    function startTouchScrollLoop() {
        if (!touchDrag || touchDrag.scrollFrame !== null) return;

        const step = () => {
            if (!touchDrag || !touchDrag.ghost) return;
            touchDrag.scrollFrame = null;

            const edge = 72;
            let delta = 0;
            if (touchDrag.pointY < edge) {
                delta = -Math.ceil((edge - touchDrag.pointY) / 6);
            } else if (touchDrag.pointY > window.innerHeight - edge) {
                delta = Math.ceil((touchDrag.pointY - (window.innerHeight - edge)) / 6);
            }

            if (delta !== 0) {
                const before = window.scrollY;
                window.scrollBy({ top: delta, left: 0, behavior: "instant" });
                if (window.scrollY !== before) {
                    updateTouchGhost();
                    updateTouchDropTarget();
                }
            }

            touchDrag.scrollFrame = window.requestAnimationFrame(step);
        };

        touchDrag.scrollFrame = window.requestAnimationFrame(step);
    }

    function cleanupTouchDrag() {
        window.removeEventListener("pointermove", handleTouchDragMove);
        window.removeEventListener("pointerup", handleTouchDragEnd);
        window.removeEventListener("pointercancel", handleTouchDragCancel);

        if (touchDrag) {
            stopTouchScrollLoop();
            if (touchDrag.ghost) touchDrag.ghost.remove();
            if (touchDrag.item) touchDrag.item.classList.remove("is-dragging");
        }

        touchDrag = null;
        dom.groupsGrid.classList.remove("is-dragging-member");
        clearDropHighlight();
    }

    function handleGroupsPointerDown(event) {
        if (event.pointerType === "mouse") return;

        const element = eventTargetElement(event);
        const grip = element ? element.closest(".group-member__grip") : null;
        if (!grip || !dom.groupsGrid.contains(grip)) return;

        const item = grip.closest(".group-member");
        if (!item) return;

        const groupIndex = Number(item.dataset.groupIndex);
        const memberIndex = Number(item.dataset.memberIndex);
        const group = state.groups[groupIndex];
        if (!group || !group.members[memberIndex]) return;

        if (touchDrag) cleanupTouchDrag();

        touchDrag = {
            pointerId: event.pointerId,
            groupIndex,
            memberIndex,
            item,
            ghost: null,
            dropTarget: null,
            pointX: event.clientX,
            pointY: event.clientY,
            startX: event.clientX,
            startY: event.clientY,
            scrollFrame: null
        };

        window.addEventListener("pointermove", handleTouchDragMove);
        window.addEventListener("pointerup", handleTouchDragEnd);
        window.addEventListener("pointercancel", handleTouchDragCancel);
        event.preventDefault();
    }

    function handleTouchDragMove(event) {
        if (!touchDrag || event.pointerId !== touchDrag.pointerId) return;

        touchDrag.pointX = event.clientX;
        touchDrag.pointY = event.clientY;

        if (!touchDrag.ghost) {
            const distance = Math.hypot(touchDrag.pointX - touchDrag.startX, touchDrag.pointY - touchDrag.startY);
            if (distance < 6) return;

            touchDrag.ghost = createTouchGhost(touchDrag.item);
            touchDrag.item.classList.add("is-dragging");
            dom.groupsGrid.classList.add("is-dragging-member");
            startTouchScrollLoop();
        }

        event.preventDefault();
        updateTouchGhost();
        updateTouchDropTarget();
    }

    function handleTouchDragEnd(event) {
        if (!touchDrag || event.pointerId !== touchDrag.pointerId) return;

        if (!touchDrag.ghost) {
            cleanupTouchDrag();
            return;
        }

        touchDrag.pointX = event.clientX;
        touchDrag.pointY = event.clientY;
        updateTouchDropTarget();

        const source = { groupIndex: touchDrag.groupIndex, memberIndex: touchDrag.memberIndex };
        const target = touchDrag.dropTarget;
        cleanupTouchDrag();

        if (target) {
            moveGroupMember(source.groupIndex, source.memberIndex, target.groupIndex, target.insertIndex, false);
        }
    }

    function handleTouchDragCancel(event) {
        if (!touchDrag || event.pointerId !== touchDrag.pointerId) return;
        cleanupTouchDrag();
    }

    function handleInlineKeydown(event) {
        if (event.key !== "Escape") return;

        const memberForm = event.target.closest("form[data-edit-member]");
        if (memberForm) {
            event.preventDefault();
            const index = Number(memberForm.dataset.editMember);
            editingMemberIndex = null;
            renderMembers();
            focusMemberAction(index, "edit-member");
            return;
        }

        const groupForm = event.target.closest("form[data-rename-group]");
        if (groupForm) {
            event.preventDefault();
            const index = Number(groupForm.dataset.renameGroup);
            editingGroupIndex = null;
            renderResults();
            focusGroupEdit(index);
        }
    }

    function handleGroupsKeydown(event) {
        if (event.key === "Escape") {
            handleInlineKeydown(event);
            return;
        }

        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        if (editingGroupIndex !== null) return;

        const element = eventTargetElement(event);
        const item = element ? element.closest(".group-member") : null;
        if (!item || !dom.groupsGrid.contains(item)) return;

        const groupIndex = Number(item.dataset.groupIndex);
        const memberIndex = Number(item.dataset.memberIndex);
        const group = state.groups[groupIndex];
        if (!group) return;

        let targetGroupIndex = groupIndex;
        let targetInsertIndex;

        if (event.key === "ArrowUp") {
            if (memberIndex === 0) return;
            targetInsertIndex = memberIndex - 1;
        } else if (event.key === "ArrowDown") {
            if (memberIndex >= group.members.length - 1) return;
            targetInsertIndex = memberIndex + 2;
        } else if (event.key === "ArrowLeft") {
            if (groupIndex === 0) return;
            targetGroupIndex = groupIndex - 1;
            targetInsertIndex = Math.min(memberIndex, state.groups[targetGroupIndex].members.length);
        } else if (event.key === "ArrowRight") {
            if (groupIndex >= state.groups.length - 1) return;
            targetGroupIndex = groupIndex + 1;
            targetInsertIndex = Math.min(memberIndex, state.groups[targetGroupIndex].members.length);
        } else {
            return;
        }

        event.preventDefault();
        moveGroupMember(groupIndex, memberIndex, targetGroupIndex, targetInsertIndex, true);
    }

    function handleHistoryClick(event) {
        const button = event.target.closest("[data-action]");
        if (!button || !dom.historyList.contains(button)) return;

        const sessionId = button.dataset.sessionId;
        if (button.dataset.action === "open-session") {
            openSession(sessionId);
        } else if (button.dataset.action === "delete-session") {
            deleteSession(sessionId);
        }
    }

    function bindEvents() {
        dom.memberForm.addEventListener("submit", (event) => {
            event.preventDefault();
            addMembersFromInput();
        });

        dom.memberInput.addEventListener("input", () => {
            clearMemberError();
            updateInputPreview();
        });

        dom.clearInputBtn.addEventListener("click", () => {
            dom.memberInput.value = "";
            clearMemberError();
            updateInputPreview();
            dom.memberInput.focus();
        });

        dom.configForm.addEventListener("submit", (event) => {
            event.preventDefault();
            generateGroups(false);
        });

        dom.groupCountInput.addEventListener("input", handleGroupCountInput);
        dom.groupCountInput.addEventListener("blur", handleGroupCountBlur);
        dom.decreaseGroups.addEventListener("click", () => stepGroupCount(-1));
        dom.increaseGroups.addEventListener("click", () => stepGroupCount(1));
        dom.groupModeSelect.addEventListener("change", handleGroupModeChange);

        dom.avoidPairsOption.addEventListener("change", handleOptionToggle);
        dom.leaderOption.addEventListener("change", handleOptionToggle);
        dom.topicOption.addEventListener("change", handleOptionToggle);
        dom.customTopicsInput.addEventListener("input", handleCustomTopicsInput);
        dom.addRuleBtn.addEventListener("click", handleAddRule);
        dom.rulesList.addEventListener("click", handleRulesClick);
        [dom.ruleMemberA, dom.ruleMemberB, dom.ruleKind].forEach((select) => {
            select.addEventListener("change", clearRuleError);
        });

        dom.membersList.addEventListener("click", handleMembersClick);
        dom.membersList.addEventListener("submit", handleMembersSubmit);
        dom.membersList.addEventListener("keydown", handleInlineKeydown);
        dom.clearMembersBtn.addEventListener("click", clearMembers);
        dom.savedClassForm.addEventListener("submit", handleSaveClassSubmit);
        dom.savedClassNameInput.addEventListener("input", clearSavedClassError);
        dom.savedClassesList.addEventListener("click", handleSavedClassesClick);

        dom.groupsGrid.addEventListener("click", handleGroupsClick);
        dom.groupsGrid.addEventListener("submit", handleGroupsSubmit);
        dom.groupsGrid.addEventListener("keydown", handleGroupsKeydown);
        dom.groupsGrid.addEventListener("dragstart", handleGroupsDragStart);
        dom.groupsGrid.addEventListener("dragover", handleGroupsDragOver);
        dom.groupsGrid.addEventListener("dragleave", handleGroupsDragLeave);
        dom.groupsGrid.addEventListener("drop", handleGroupsDrop);
        dom.groupsGrid.addEventListener("dragend", handleGroupsDragEnd);
        dom.groupsGrid.addEventListener("pointerdown", handleGroupsPointerDown);

        dom.regenerateBtn.addEventListener("click", () => generateGroups(true));
        dom.shuffleSkipBtn.addEventListener("click", skipGroupCreation);
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape" || !groupCreation) return;
            event.preventDefault();
            skipGroupCreation();
        });
        dom.copyAllBtn.addEventListener("click", copyAllResults);
        dom.shareBtn.addEventListener("click", shareAllResults);
        dom.downloadBtn.addEventListener("click", downloadResults);
        dom.printBtn.addEventListener("click", printResults);
        dom.refreshStaleBtn.addEventListener("click", () => generateGroups(true));

        dom.historyList.addEventListener("click", handleHistoryClick);
        dom.clearHistoryBtn.addEventListener("click", clearHistory);

        dom.resetSessionBtn.addEventListener("click", resetSession);
        dom.exportJsonBtn.addEventListener("click", exportJsonData);
        dom.importJsonBtn.addEventListener("click", () => {
            if (groupCreation) return;
            dom.importJsonInput.value = "";
            dom.importJsonInput.click();
        });
        dom.importJsonInput.addEventListener("change", () => {
            const file = dom.importJsonInput.files && dom.importJsonInput.files[0];
            if (file) importJsonFile(file);
        });
        dom.deleteAllBtn.addEventListener("click", deleteAllData);

        dom.presentBtn.addEventListener("click", openPresentation);
        dom.presentationPrevBtn.addEventListener("click", () => movePresentation(-1));
        dom.presentationNextBtn.addEventListener("click", () => movePresentation(1));
        dom.presentationCloseBtn.addEventListener("click", closePresentation);
        document.addEventListener("keydown", handlePresentationKeydown);
        dom.presentationDialog.addEventListener("click", handlePresentationDialogClick);
        dom.presentationDialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            closePresentation();
        });
        dom.presentationDialog.addEventListener("close", handlePresentationClosed);
    }

    function init() {
        const restored = storage.read();

        if (restored.status === "unavailable") {
            storageIssue = "unavailable";
        } else if (restored.status === "invalid") {
            readWarning = "Data tersimpan tidak dapat dibaca sehingga DeTim dimulai dari data kosong. Data lama akan diganti setelah Anda menyimpan perubahan.";
        }

        state = restored.data;
        state.options = grouping.normalizeOptions(state.options, state.members);
        normalizeGroupCount();
        applyTheme(state.settings.theme);
        bindEvents();
        renderAll();
        registerServiceWorker();
    }

    init();
})();
