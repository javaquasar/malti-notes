(function () {
    function getConfig() {
        return window.MaltiVocabReviewPage || null;
    }

    function getStore() {
        return window.MaltiReviewStore || null;
    }

    function getRenderer() {
        return window.MaltiVocabRenderer || null;
    }

    function getGroupSelector(groupId) {
        const config = getConfig();
        return "[" + config.groupAttribute + '="' + groupId + '"]';
    }

    // Resolve once so single-card and bulk actions agree after removal and re-addition.
    const linkedIds = new WeakMap();
    function makeReviewId(item) {
        const config = getConfig();
        const store = getStore();
        const ids = item.review?.existingIds;
        if (ids?.length) {
            if (!linkedIds.has(item)) linkedIds.set(item, ids.find(id => store?.hasWord(id)) || ids[0]);
            return linkedIds.get(item);
        }
        const key = store ? store.normalizeForKey(item.slug || item.maltese) : String(item.slug || item.maltese || "").toLowerCase();
        return "word::" + config.reviewPrefix + "::" + key;
    }

    function createPageController() {
        const config = getConfig();
        const reviewButtons = [];
        const bulkButtons = [];
        let allItems = [];

        function updateSummary() {
            const summary = document.querySelector("[data-review-summary]");
            const store = getStore();
            if (!summary || !store) {
                return;
            }
            const stats = store.getStats();
            summary.textContent = stats.total + " saved, " + stats.due + " due";
        }

        function toReviewWord(item, group) {
            return {
                id: makeReviewId(item),
                contentId: item.id || item.slug || "",
                maltese: item.maltese,
                english: item.english,
                topic: group.title || config.defaultTopic || "General",
                sourcePage: config.sourcePage,
                example: item.example || '',
                exampleTranslation: item.exampleTranslation || '',
                imageRole: item.imageRole || 'context',
                imageQuizEligible: item.imageQuizEligible === true,
                image: item.image || "",
                imageAlt: item.imageAlt || item.english || item.maltese,
                swatchStyle: item.swatchStyle || ""
            };
        }

        function syncReviewButton(button) {
            const store = getStore();
            if (!store) {
                return;
            }
            const exists = store.hasWord(button.dataset.reviewId);
            const isIconButton = button.classList.contains("review-add-button--icon");
            button.textContent = exists
                ? (isIconButton ? "Remove from Review" : "Saved for Review")
                : "Add to Review";
            button.classList.toggle("is-added", !!exists);
            button.disabled = isIconButton ? false : !!exists;

            if (isIconButton) {
                const label = exists ? "Remove from review" : "Add to review";
                button.setAttribute("aria-label", label);
                button.setAttribute("title", label);
                button.setAttribute("aria-pressed", String(!!exists));
            }
        }

        function syncBulkButton(button) {
            const store = getStore();
            if (!store) {
                return;
            }
            const items = JSON.parse(button.dataset.items || "[]");
            const unsaved = items.filter(function (item) {
                return !store.hasWord(item.id);
            }).length;
            const label = button.dataset.bulkLabel || "Add section to review";
            const currentLabel = unsaved === 0 ? "Section saved" : label;
            button.textContent = currentLabel;
            button.setAttribute("aria-label", currentLabel);
            if (button.dataset.bulkMobileLabel) {
                button.dataset.mobileLabel = unsaved === 0 ? "Saved" : button.dataset.bulkMobileLabel;
            }
            button.disabled = unsaved === 0;

            const status = button.parentElement && button.parentElement.querySelector("[data-section-status]");
            if (status) {
                status.textContent = unsaved === 0 ? items.length + " saved" : (items.length - unsaved) + " saved, " + unsaved + " left";
            }
        }

        function refreshReviewUi() {
            reviewButtons.forEach(syncReviewButton);
            bulkButtons.forEach(syncBulkButton);
            updateSummary();
        }

        function addWords(words) {
            const store = getStore();
            if (!store) {
                return;
            }
            words.forEach(function (word) {
                if (!store.hasWord(word.id)) {
                    store.addWord(word);
                }
            });
            refreshReviewUi();
        }

        function createReviewButton(item, group) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "review-add-button";
            if (config.reviewButtonMode !== "text") {
                button.classList.add("review-add-button--icon");
            }
            button.dataset.reviewId = makeReviewId(item);
            button.addEventListener("click", function () {
                const store = getStore();
                if (button.classList.contains("review-add-button--icon") && store?.hasWord(button.dataset.reviewId)) {
                    store.removeWord(button.dataset.reviewId);
                    refreshReviewUi();
                    return;
                }
                addWords([toReviewWord(item, group)]);
            });
            reviewButtons.push(button);
            return button;
        }

        function createBulkActionRow(label, words) {
            const row = document.createElement("div");
            row.className = "toolbar-row";
            row.setAttribute("data-section-review-row", "true");

            const button = document.createElement("button");
            button.type = "button";
            button.className = "action-button";
            button.dataset.items = JSON.stringify(words);
            button.dataset.bulkLabel = label;
            button.addEventListener("click", function () {
                addWords(JSON.parse(button.dataset.items || "[]"));
            });

            const status = document.createElement("span");
            status.className = "status-chip";
            status.setAttribute("data-section-status", "");

            row.appendChild(button);
            row.appendChild(status);
            bulkButtons.push(button);
            syncBulkButton(button);
            return row;
        }

        function injectPageBulkButton(words) {
            const toolbar = document.querySelector(config.pageToolbarSelector);
            if (!toolbar || toolbar.querySelector("[data-page-review-add]")) {
                return;
            }

            const button = document.createElement("button");
            button.type = "button";
            button.className = "action-button";
            button.dataset.pageReviewAdd = "true";
            button.dataset.items = JSON.stringify(words);
            button.dataset.bulkLabel = config.pageBulkLabel || "Add all words";
            button.dataset.bulkMobileLabel = config.pageBulkMobileLabel || "Add words";
            button.addEventListener("click", function () {
                addWords(JSON.parse(button.dataset.items || "[]"));
            });

            toolbar.insertBefore(button, toolbar.children[1] || null);
            bulkButtons.push(button);
            syncBulkButton(button);
        }

        function renderGroups(data) {
            const renderer = getRenderer();
            if (!renderer) {
                return;
            }

            allItems = [];

            (data.groups || []).forEach(function (group) {
                const container = document.querySelector(getGroupSelector(group.id));
                if (!container) {
                    return;
                }
                container.dataset.courseContentGroup = group.id;

                const publishableItems = (group.items || []).filter(function (item) {
                    return item && item.verificationStatus !== "needs-review";
                });
                const words = publishableItems.map(function (item) {
                    const word = toReviewWord(item, group);
                    allItems.push(word);
                    return word;
                });
                // A linked card keeps the original page's wording and review history.
                if (getStore().syncWordContent) {
                    getStore().syncWordContent(words.filter((_, index) => !publishableItems[index].review?.existingIds?.length));
                }

                const previous = container.previousElementSibling;
                if (!previous || !previous.hasAttribute("data-section-review-row")) {
                    container.parentNode.insertBefore(createBulkActionRow("Add section to review", words), container);
                }

                renderer.renderFigureGroup(container, Object.assign({}, group, { items: publishableItems }), {
                    cardClass: config.cardClass || "visual-vocab-card",
                    reviewButtonFactory: function (item) {
                        return createReviewButton(item, group);
                    }
                });
            });

            renderer.addImageCredits(allItems);
            injectPageBulkButton(allItems);
            refreshReviewUi();
            document.dispatchEvent(new CustomEvent("malti-vocab-rendered", {
                detail: { data: data, config: config }
            }));
        }

        function loadData() {
            fetch(config.dataUrl)
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error("Could not load vocab data.");
                    }
                    return response.json();
                })
                .then(renderGroups)
                .catch(function (error) {
                    console.error(error);
                });
        }

        return {
            loadData: loadData
        };
    }

    document.addEventListener("DOMContentLoaded", function () {
        const config = getConfig();
        if (!config || !getStore() || !getRenderer()) {
            return;
        }
        createPageController().loadData();
    });
}());
