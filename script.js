/**
 * GMod Loading Screen Integration
 * Vitrum RP - Premium Loading Screen
 */

const elements = {
    progressBar: document.getElementById('progressBar'),
    statusText: document.getElementById('statusText'),
    serverName: document.getElementById('serverName'),
    mapName: document.getElementById('mapName'),
    playerCount: document.getElementById('playerCount'),
    steamID: document.getElementById('steamID'),
    queuePos: document.getElementById('queuePos'),
    bgMusic: document.getElementById('bgMusic'),
    musicToggle: document.getElementById('musicToggle'),
    musicIcon: document.getElementById('musicIcon')
};

let totalFiles = 100;
let neededFiles = 100;
let isMuted = false;

// --- GMod API Functions ---

/**
 * Called when the loading screen first loads
 */
window.GameDetails = function(servername, serverurl, mapname, maxplayers, steamid, gamemode) {
    updateServerInfo(servername, mapname, maxplayers, steamid);
};

function updateServerInfo(name, map, max, steam) {
    if (name) elements.serverName.innerText = name;
    if (map) elements.mapName.innerText = map;
    if (max) elements.playerCount.innerText = `0 / ${max}`;
    if (steam) elements.steamID.innerText = steam;
    
    attemptPlayMusic();
}

/**
 * Fallback: Check URL parameters
 * GMod often passes these in the query string if defined in sv_loadingurl
 */
const urlParams = new URLSearchParams(window.location.search);
const pSteam = urlParams.get('steamid');
const pMap = urlParams.get('mapname');

if (pSteam || pMap) {
    updateServerInfo(null, pMap, null, pSteam);
}


/**
 * Called when the number of files to download is known
 */
window.SetFilesTotal = function(total) {
    totalFiles = total;
};

/**
 * Called when the number of files left to download changes
 */
window.SetFilesNeeded = function(needed) {
    neededFiles = needed;
    updateProgress();
};

/**
 * Called when a file starts downloading
 */
window.DownloadingFile = function(fileName) {
    elements.statusText.innerText = `Téléchargement : ${fileName}...`;
    // We can also decrement neededFiles manually if GMod doesn't call SetFilesNeeded frequently enough
};

/**
 * Called when the loading status changes
 */
window.SetStatusChanged = function(status) {
    elements.statusText.innerText = status;
};

// --- Helper Functions ---

function updateProgress() {
    const downloaded = totalFiles - neededFiles;
    const percentage = (downloaded / totalFiles) * 100;
    elements.progressBar.style.width = `${Math.max(5, percentage)}%`;
}

/**
 * Handle Music Toggle
 */
elements.musicToggle.addEventListener('click', () => {
    if (isMuted) {
        elements.bgMusic.play();
        elements.musicIcon.setAttribute('name', 'volume-medium');
    } else {
        elements.bgMusic.pause();
        elements.musicIcon.setAttribute('name', 'volume-mute');
    }
    isMuted = !isMuted;
});

function attemptPlayMusic() {
    elements.bgMusic.volume = 0.3; // Low volume for "tranquille" vibe
    elements.bgMusic.play().catch(e => {
        console.log("Auto-play blocked by browser. Click anywhere to play music.");
        // GMod browser usually allows auto-play, but just in case:
        document.body.addEventListener('click', () => {
            elements.bgMusic.play();
        }, { once: true });
    });
}

/**
 * Synchronization of the Queue
 * Looks for 'queue' or 'queuepos' in the URL parameters for real data
 */
function syncQueue() {
    const urlParams = new URLSearchParams(window.location.search);
    const realPos = urlParams.get('queue') || urlParams.get('queuepos');
    
    const pos = realPos ? parseInt(realPos) : 1;
    elements.queuePos.innerText = `#${pos}`;
    
    // Estimation logic (2 minutes per person in queue)
    const estElement = document.getElementById('queueEst');
    let minutes = pos * 2;
    
    if (estElement) {
        if (pos <= 1 && !realPos) {
            estElement.innerText = "Connexion en cours...";
        } else {
            estElement.innerText = `Estimation : ~${minutes} min`;
        }
    }
}

/**
 * Background Slider Logic
 */
function startBgSlider() {
    const slides = document.querySelectorAll('.bg-slide');
    let currentSlide = 0;

    setInterval(() => {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }, 10000); // Change every 10 seconds
}

// Initial calls
syncQueue();
startBgSlider();


// Check if we are in GMod or Browser
if (!navigator.userAgent.includes("GarrysMod")) {
    // Debug mode for browser testing
    console.log("Debug Mode: Running outside of Garry's Mod");
    setTimeout(() => {
        window.GameDetails("VITRUM RP - DEBUG", "", "rp_city_test", 128, "STEAM_0:1:12345678", "darkrp");
    }, 500);
}
