"use strict";
async function getJSON(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
        controller.abort();
    }, 5000);
    try {
        const response = await fetch(url, {
            signal: controller.signal
        });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return await response.json();
    }
    finally {
        clearTimeout(timeout);
    }
}
const searchForm = document.getElementById("searchForm");
const queryInput = document.getElementById("queryInput");
const searchBtn = document.getElementById("searchBtn");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
function setStatus(text) {
    statusEl.textContent = text;
}
function createCard(item) {
    const card = document.createElement("div");
    card.className = "card";
    const title = document.createElement("h3");
    title.textContent = item.strMeal;
    const detail = document.createElement("p");
    detail.textContent = `${item.strCategory} - ${item.strArea}`;
    card.appendChild(title);
    card.appendChild(detail);
    return card;
}
function render(items) {
    resultsEl.innerHTML = "";
    if (items.length === 0) {
        setStatus("No results found.");
        return;
    }
    items.forEach(item => {
        resultsEl.appendChild(createCard(item));
    });
    setStatus(`Loaded ${items.length} result(s).`);
}
function buildURL(query) {
    return `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
}
searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const query = queryInput.value.trim();
    if (!query) {
        setStatus("Please enter a meal name.");
        return;
    }
    searchBtn.disabled = true;
    setStatus("Loading...");
    resultsEl.innerHTML = "";
    try {
        const data = await getJSON(buildURL(query));
        const meals = data.meals ?? [];
        render(meals);
        localStorage.setItem("lastQuery", query);
    }
    catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
            setStatus("Request timed out after 5 seconds.");
        }
        else {
            setStatus(`Load failed: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }
    finally {
        searchBtn.disabled = false;
    }
});
window.addEventListener("DOMContentLoaded", () => {
    const lastQuery = localStorage.getItem("lastQuery");
    if (lastQuery) {
        queryInput.value = lastQuery;
    }
});
