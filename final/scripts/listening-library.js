const libraryCards = document.querySelector("#library-cards");
const accordionButtons = document.querySelectorAll(".accordion-button");

const dialog = document.querySelector("#piece-dialog");
const dialogVideo = document.querySelector("#dialog-video");
const closeDialog = document.querySelector("#close-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogComposer = document.querySelector("#dialog-composer");
const dialogPerformer = document.querySelector("#dialog-performer");
const dialogStyle = document.querySelector("#dialog-style");

const DATA_URL = "data/repertoire.json";

let repertoire = [];
let youtubeVideos = new Map();

async function loadRepertoire() {
    try {
        const response = await fetch(DATA_URL);

        if (!response.ok) {
            throw new Error("Unable to load repertoire data.");
        }

        repertoire = await response.json();

        const savedCategory = localStorage.getItem("selectedCategory") || "chamber";

        displayCategory(savedCategory);
        setupCategoryButtons();
    } catch (error) {
        console.error(error);

        if (libraryCards) {
            libraryCards.innerHTML = `
                <p class="error-message">
                    🎻 The orchestra is still tuning... the Listening Library could not load.
                    Please refresh the page and try again.
                </p>
            `;
        }
    }
}

function setupCategoryButtons() {
    accordionButtons.forEach(button => {
        button.addEventListener("click", event => {
            event.preventDefault();

            const category = button.dataset.category;

            localStorage.setItem("selectedCategory", category);

            displayCategory(category);
        });
    });
}

function displayCategory(category) {
    const selectedPieces = repertoire.filter(piece => piece.category === category);

    accordionButtons.forEach(button => {
        const isActive = button.dataset.category === category;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-expanded", String(isActive));
    });

    displayCards(selectedPieces);
}

function displayCards(items) {
    if (!libraryCards) return;

    libraryCards.innerHTML = "";

    items.forEach(piece => {
        const video = youtubeVideos.get(piece.videoId);
        const youtubeTitle = video?.snippet?.title || `${piece.composer} – ${piece.work}`;
        const thumbnail =
            video?.snippet?.thumbnails?.medium?.url ||
            `https://img.youtube.com/vi/${piece.videoId}/mqdefault.jpg`;

        const card = document.createElement("article");
        card.classList.add("repertoire-card");

        card.innerHTML = `
            <img src="${thumbnail}" alt="${youtubeTitle}" loading="lazy">
            <div class="repertoire-card-content">
                <h3>${piece.work}</h3>
                <p><strong>Composer:</strong> ${piece.composer}</p>
                <p><strong>Performer:</strong> ${piece.performer}</p>
                <p><strong>Style:</strong> ${piece.style}</p>
                <button class="details-button" type="button">
                    View Details
                </button>
            </div>
        `;

        const detailsButton = card.querySelector(".details-button");

        detailsButton.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();
            openDialog(piece, video);
        });

        libraryCards.appendChild(card);
    });
}

function openDialog(piece, video) {
    if (!dialog) {
        console.error("Dialog element not found.");
        return;
    }

    const youtubeTitle = video?.snippet?.title || `${piece.composer} – ${piece.work}`;

    dialogTitle.textContent = piece.work;
    dialogComposer.innerHTML = `<strong>Composer:</strong> ${piece.composer}`;
    dialogPerformer.innerHTML = `<strong>Performer:</strong> ${piece.performer}`;
    dialogStyle.innerHTML = `<strong>Style:</strong> ${piece.style}`;

    dialogVideo.innerHTML = `
        <iframe
            src="https://www.youtube.com/embed/${piece.videoId}"
            title="${youtubeTitle}"
            allowfullscreen>
        </iframe>
    `;

    dialog.showModal();
}

if (closeDialog) {
    closeDialog.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        dialog.close();
        dialogVideo.innerHTML = "";
    });
}


loadRepertoire();