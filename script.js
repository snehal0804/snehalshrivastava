const arena = document.querySelector(".arena");
const tossButton = document.querySelector("[data-toss]");
const againButton = document.querySelector("[data-again]");
const result = document.querySelector("[data-result]");
const resultTitle = document.querySelector("[data-result-title]");
const resultCopy = document.querySelector("[data-result-copy]");
const resultImage = document.querySelector("[data-result-image]");
const announcement = document.querySelector("[data-announcement]");
const photoInputs = document.querySelectorAll("[data-photo-input]");
const photoUrls = new Map();
const tossDuration = 1500;
let tossTimer;

const destinationDetails = {
    mountains: {
        title: "Mountain trip!",
        copy: "Pack your layers—we're heading for crisp air and alpine views."
    },
    beach: {
        title: "Beach trip!",
        copy: "Time to find the sunshine—we're off for a little toes-in-the-sand escape."
    }
};

photoInputs.forEach((input) => {
    input.addEventListener("change", () => {
        const file = input.files?.[0];
        if (!file) {
            return;
        }

        if (!file.type.startsWith("image/")) {
            announcement.textContent = "Please choose an image file.";
            input.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            announcement.textContent = "That image is larger than 10 MB. Please choose a smaller photo.";
            input.value = "";
            return;
        }

        const destination = input.dataset.photoInput;
        const card = document.querySelector(`[data-destination="${destination}"]`);
        const image = card.querySelector(".uploaded-image");
        const art = card.querySelector(".landscape-art");
        const previousUrl = photoUrls.get(destination);

        if (previousUrl) {
            URL.revokeObjectURL(previousUrl);
        }

        const imageUrl = URL.createObjectURL(file);
        photoUrls.set(destination, imageUrl);
        image.src = imageUrl;
        image.hidden = false;
        art.hidden = true;
        announcement.textContent = `Your ${destination === "mountains" ? "mountain" : "beach"} photo is ready.`;
    });
});

const flipCoin = () => {
    if (window.crypto?.getRandomValues) {
        const value = new Uint32Array(1);
        window.crypto.getRandomValues(value);
        return value[0] % 2 === 0 ? "mountains" : "beach";
    }

    return Math.random() < 0.5 ? "mountains" : "beach";
};

tossButton.addEventListener("click", () => {
    if (arena.dataset.phase !== "ready") {
        return;
    }

    const destination = flipCoin();
    arena.dataset.phase = "flipping";
    tossButton.querySelector("span").textContent = "The coin is flipping…";
    announcement.textContent = "The coin is in the air. Your destination is still a secret.";

    tossTimer = window.setTimeout(() => {
        const details = destinationDetails[destination];
        const winningCard = document.querySelector(`[data-destination="${destination}"]`);
        const uploadedImage = winningCard.querySelector(".uploaded-image");
        const destinationArt = winningCard.querySelector(".landscape-art");

        resultTitle.textContent = details.title;
        resultCopy.textContent = details.copy;
        resultImage.replaceChildren((uploadedImage.hidden ? destinationArt : uploadedImage).cloneNode(true));
        result.hidden = false;
        arena.dataset.phase = "revealed";
        announcement.textContent = `The coin has landed. ${details.title}`;
    }, tossDuration);
});

againButton.addEventListener("click", () => {
    window.clearTimeout(tossTimer);
    result.hidden = true;
    resultImage.replaceChildren();
    arena.dataset.phase = "ready";
    tossButton.querySelector("span").textContent = "Flip the coin";
    announcement.textContent = "Back to the choices. Flip the coin when you're ready.";
});
