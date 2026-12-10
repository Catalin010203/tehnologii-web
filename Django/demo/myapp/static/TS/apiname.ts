interface Meal {
    idMeal: string;
    strMeal: string;
    strCategory: string;
    strArea: string;
    strMealThumb: string;
}

interface MealResponse {
    meals: Meal[] | null;
}


async function getJSON<T>(url: string): Promise<T> {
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

        return await response.json() as T;

    } finally {
        clearTimeout(timeout);
    }
}


const searchForm = document.getElementById("searchForm") as HTMLFormElement;
const queryInput = document.getElementById("queryInput") as HTMLInputElement;
const searchBtn = document.getElementById("searchBtn") as HTMLButtonElement;
const statusEl = document.getElementById("status") as HTMLParagraphElement;
const resultsEl = document.getElementById("results") as HTMLDivElement;


function setStatus(text: string): void {
    statusEl.textContent = text;
}


function createCard(item: Meal): HTMLElement {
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

function render(items: Meal[]): void {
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


function buildURL(query: string): string {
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
        const data = await getJSON<MealResponse>(buildURL(query));
        const meals = data.meals ?? [];

        render(meals);

        localStorage.setItem("lastQuery", query);

    } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
            setStatus("Request timed out after 5 seconds.");
        } else {
            setStatus(`Load failed: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    } finally {
        searchBtn.disabled = false;
    }
});


window.addEventListener("DOMContentLoaded", () => {
    const lastQuery = localStorage.getItem("lastQuery");

    if (lastQuery) {
        queryInput.value = lastQuery;
    }
});