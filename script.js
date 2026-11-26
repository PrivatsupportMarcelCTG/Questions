// HIER DEINE DISCORD WEBHOOK URL EINFÜGEN:
const WEBHOOK_URL = "https://discord.com/api/webhooks/1575428099494121564/h2A2kLmSFyZdU4XDTNYzCKQ0ssL2xYjH5LYFug_CeMKJZR8DFo-nCx__OsDRi2EP7u2K";

const form = document.getElementById("questionForm");
const usernameGroup = document.getElementById("usernameGroup");
const usernameInput = document.getElementById("username");
const questionInput = document.getElementById("question");
const charCount = document.getElementById("charCount");
const submitBtn = document.getElementById("submitBtn");
const statusMessage = document.getElementById("statusMessage");
const modeRadios = document.querySelectorAll('input[name="identityMode"]');

// Zwischen Username-Feld und Anonym umschalten
modeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
        const isAnonymous = radio.value === "anonymous" && radio.checked;
        if (isAnonymous) {
            usernameGroup.style.display = "none";
            usernameInput.value = "";
            usernameInput.required = false;
        } else if (radio.value === "named" && radio.checked) {
            usernameGroup.style.display = "block";
            usernameInput.required = true;
        }
    });
});

// Zeichenzähler aktualisieren
questionInput.addEventListener("input", () => {
    charCount.textContent = questionInput.value.length;
});

// Farben für die Discord-Embeds je nach Kategorie (Dezimalwerte)
const categoryColors = {
    "Allgemein": 9807270,                 // Grau
    "Instagram": 14761354,                // Pink/Lila
    "TikTok": 65490,                      // Cyan/Türkis
    "YouTube Videos": 16711680,           // Rot
    "Geplante YouTube Videos": 16753920   // Orange/Gold
};

// Einfacher Spam-Schutz (Cooldown in Sekunden)
let lastSubmitTime = 0;
const COOLDOWN_SECONDS = 15;

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const now = Date.now();
    if (now - lastSubmitTime < COOLDOWN_SECONDS * 1000) {
        const remaining = Math.ceil((COOLDOWN_SECONDS * 1000 - (now - lastSubmitTime)) / 1000);
        showStatus(`Bitte warte noch ${remaining} Sekunden, bevor du erneut sendest.`, "error");
        return;
    }

    const selectedMode = document.querySelector('input[name="identityMode"]:checked').value;
    const rawUsername = usernameInput.value.trim();
    const isAnonymous = selectedMode === "anonymous";

    const displayUser = isAnonymous
        ? "Anonym (kein Gruß)"
        : `${rawUsername} (Gruß im Video/Insta erlaubt)`;

    const category = document.getElementById("category").value;
    const question = questionInput.value.trim();

    if (!isAnonymous && !rawUsername) {
        showStatus("Bitte gib deinen Username ein oder wähle 'Anonym bleiben'.", "error");
        return;
    }

    if (!category || !question) {
        showStatus("Bitte wähle eine Kategorie und gib eine Frage ein.", "error");
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Wird gesendet...";
    statusMessage.textContent = "";

    const payload = {
        username: "Fragen-Bot",
        embeds: [
            {
                title: `📩 Neue Frage (${category})`,
                color: categoryColors[category] || 5814783,
                fields: [
                    {
                        name: "👤 User / Gruß-Status",
                        value: displayUser,
                        inline: true
                    },
                    {
                        name: "📂 Kategorie",
                        value: `**${category}**`,
                        inline: true
                    },
                    {
                        name: "❓ Frage",
                        value: question
                    }
                ],
                footer: {
                    text: "Eingereicht über das Fragen-Portal"
                },
                timestamp: new Date().toISOString()
            }
        ]
    };

    try {
        const response = await fetch(WEBHOOK_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            lastSubmitTime = Date.now();
            form.reset();
            usernameGroup.style.display = "block";
            usernameInput.required = true;
            charCount.textContent = "0";
            showStatus("✅ Deine Frage wurde erfolgreich abgeschickt!", "success");
        } else {
            throw new Error(`Fehlercode: ${response.status}`);
        }
    } catch (error) {
        console.error("Webhook Fehler:", error);
        showStatus("❌ Fehler beim Senden. Bitte prüfe die Webhook-URL oder versuche es später erneut.", "error");
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Frage absenden";
    }
});

function showStatus(text, type) {
    statusMessage.textContent = text;
    statusMessage.className = `status-message status-${type}`;
}
