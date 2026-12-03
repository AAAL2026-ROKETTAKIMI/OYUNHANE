const gameGrid = document.querySelector("#game-grid");
const searchInput = document.querySelector("#game-search");
const libraryStatus = document.querySelector("#library-status");
const gameDialog = document.querySelector("#game-dialog");
const gameFrame = document.querySelector("#game-frame");
const dialogTitle = document.querySelector("#dialog-title");
const dialogControls = document.querySelector("#dialog-controls");
const closeGameButton = document.querySelector("#close-game");

let games = [];

function createGameCard(game) {
  const card = document.createElement("article");
  card.className = "game-card";

  const cover = document.createElement("div");
  cover.className = "game-cover";
  cover.setAttribute("aria-hidden", "true");

  const icon = document.createElement("span");
  icon.className = "cover-icon";
  icon.textContent = game.icon || "✦";
  cover.append(icon);

  const info = document.createElement("div");
  info.className = "game-info";

  const category = document.createElement("span");
  category.className = "game-category";
  category.textContent = game.category;

  const title = document.createElement("h3");
  title.textContent = game.title;

  const description = document.createElement("p");
  description.textContent = game.description;

  const playButton = document.createElement("button");
  playButton.className = "play-button";
  playButton.type = "button";
  playButton.innerHTML = "<span>Oyunu başlat</span><span aria-hidden=\"true\">↗</span>";
  playButton.addEventListener("click", () => openGame(game));

  info.append(category, title, description, playButton);
  card.append(cover, info);
  return card;
}

function renderGames() {
  const query = searchInput.value.trim().toLocaleLowerCase("tr");
  const filteredGames = games.filter((game) => {
    const searchableText = `${game.title} ${game.description} ${game.category}`.toLocaleLowerCase("tr");
    return searchableText.includes(query);
  });

  gameGrid.replaceChildren();

  if (filteredGames.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "Aramana uygun oyun bulunamadı.";
    gameGrid.append(emptyState);
    return;
  }

  gameGrid.append(...filteredGames.map(createGameCard));
}

function openGame(game) {
  dialogTitle.textContent = game.title;
  dialogControls.textContent = game.controls ? `Kontroller: ${game.controls}` : "";
  gameFrame.src = new URL(game.path, document.baseURI).href;
  gameDialog.showModal();
  gameFrame.addEventListener("load", () => gameFrame.focus(), { once: true });
}

function closeGame() {
  gameDialog.close();
}

searchInput.addEventListener("input", renderGames);
closeGameButton.addEventListener("click", closeGame);
gameDialog.addEventListener("click", (event) => {
  if (event.target === gameDialog) {
    closeGame();
  }
});
gameDialog.addEventListener("close", () => {
  gameFrame.removeAttribute("src");
});

fetch("./games.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Oyun listesi yüklenemedi (${response.status}).`);
    }
    return response.json();
  })
  .then((catalog) => {
    if (!Array.isArray(catalog.games)) {
      throw new Error("Oyun listesi biçimi geçersiz.");
    }
    games = catalog.games;
    libraryStatus.textContent = games.length ? "" : "Henüz oyun eklenmemiş.";
    renderGames();
  })
  .catch((error) => {
    libraryStatus.textContent = "Oyunlar yüklenemedi. Lütfen sayfayı yenileyip tekrar dene.";
    console.error(error);
  });
