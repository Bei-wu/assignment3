
// Get page elements

const bootScreen = document.getElementById("boot-screen");
const bootFill = document.getElementById("boot-fill");

const desktop = document.getElementById("desktop");
const workspace = document.getElementById("workspace");
const desktopHint = document.getElementById("desktop-hint");

const computer = document.getElementById("computer");
const folder = document.getElementById("folder");
const recycleBin = document.getElementById("recycle-bin");
const settings = document.getElementById("settings");
const secretFile = document.getElementById("secret-file");

const messageWindow = document.getElementById("message-window");
const messageTitle = document.getElementById("message-title");
const messageText = document.getElementById("message-text");

const folderWindow = document.getElementById("folder-window");
const settingsWindow = document.getElementById("settings-window");
const shutdownWindow = document.getElementById("shutdown-window");

const startButton = document.getElementById("start-button");
const startMenu = document.getElementById("start-menu");
const taskStatus = document.getElementById("task-status");

const endScreen = document.getElementById("end-screen");


// Project variables

let currentStage = 1;
let folderAttempts = 0;
let deleteAttempts = 0;

let settingsApplied = false;
let fileSelected = false;

let selectedColor = "#008080";
let holdTimer = null;
let shutdownComplete = false;

const desktopIcons = document.querySelectorAll(".desktop-icon");


// Show and hide elements

function showElement(element) {
    element.classList.remove("hidden");
}

function hideElement(element) {
    element.classList.add("hidden");
}


// Close all windows

function closeWindows() {
    hideElement(messageWindow);
    hideElement(folderWindow);
    hideElement(settingsWindow);
    hideElement(shutdownWindow);
}


// Display system messages

function showMessage(title, text) {

    hideElement(folderWindow);
    hideElement(settingsWindow);

    messageTitle.textContent = title;
    messageText.textContent = text;

    showElement(messageWindow);

    taskStatus.textContent = title;
}

function closeMessage() {

    hideElement(messageWindow);

    taskStatus.textContent = "Desktop";
}

document.getElementById("message-ok")
    .addEventListener("click", closeMessage);

document.getElementById("message-close")
    .addEventListener("click", closeMessage);


// Keep icons inside the workspace

function moveIcon(icon, x, y) {

    const maxX = Math.max(
        0,
        workspace.clientWidth - icon.offsetWidth
    );

    const maxY = Math.max(
        0,
        workspace.clientHeight - icon.offsetHeight - 45
    );

    x = Math.max(0, Math.min(x, maxX));
    y = Math.max(0, Math.min(y, maxY));

    icon.style.left = x + "px";
    icon.style.top = y + "px";
}


// Default desktop layout

function defaultLayout() {

    const spacing = 95;
    const availableHeight = workspace.clientHeight - 55;

    const rows = Math.max(
        1,
        Math.floor(availableHeight / spacing)
    );

    for (let i = 0; i < desktopIcons.length; i++) {

        let column = Math.floor(i / rows);
        let row = i % rows;

        moveIcon(
            desktopIcons[i],
            15 + column * 105,
            10 + row * spacing
        );
    }
}


// State 1: Boot screen

let bootProgress = 0;

const bootTimer = setInterval(function () {

    bootProgress += 5;

    bootFill.style.width = bootProgress + "%";

    if (bootProgress >= 100) {

        clearInterval(bootTimer);

        setTimeout(function () {

            hideElement(bootScreen);
            showElement(desktop);

            currentStage = 2;

            defaultLayout();

            desktopHint.textContent =
                "Open Documents to begin.";

        }, 300);
    }

}, 100);


// State 2: Normal desktop

computer.addEventListener("click", function () {

    if (currentStage === 6) {
        return;
    }

    showMessage(
        "System Information",
        "Desktop OS 1.0 | Local system"
    );

});


// Update the taskbar clock

function updateClock() {

    const now = new Date();

    let hours = now.getHours();
    let minutes = now.getMinutes();

    let period = "AM";

    if (hours >= 12) {
        period = "PM";
    }

    hours = hours % 12;

    if (hours === 0) {
        hours = 12;
    }

    if (minutes < 10) {
        minutes = "0" + minutes;
    }

    document.getElementById("system-clock").textContent =
        hours + ":" + minutes + " " + period;
}

updateClock();

setInterval(updateClock, 1000);


// State 3: Runaway folder

function moveFolder() {

    if (folderAttempts >= 3 || currentStage > 3) {
        return;
    }

    currentStage = 3;

    folderAttempts++;

    const width = workspace.clientWidth;
    const height = workspace.clientHeight;

    let x = 0;
    let y = 0;

    // Move to a different position each time

    if (folderAttempts === 1) {

        x = width * 0.65;
        y = height * 0.15;

    } else if (folderAttempts === 2) {

        x = width * 0.35;
        y = height * 0.60;

    } else {

        x = width * 0.70;
        y = height * 0.45;

    }

    moveIcon(folder, x, y);

    taskStatus.textContent = "Documents";

    if (folderAttempts < 3) {

        desktopHint.textContent =
            "The folder has moved. Try again.";

    } else {

        desktopHint.textContent =
            "Documents is now available.";

    }
}


// Move the folder when the mouse enters it

folder.addEventListener("mouseenter", function () {

    if (window.matchMedia("(hover: hover)").matches) {

        moveFolder();

    }
});


// Open the folder after three attempts

folder.addEventListener("click", function () {

    if (currentStage === 6) {
        return;
    }

    if (folderAttempts < 3) {

        // Alternative interaction for touchscreens
        // and keyboard users

        moveFolder();

        return;
    }

    if (currentStage < 4) {

        currentStage = 4;

        showElement(secretFile);

        moveIcon(
            secretFile,
            workspace.clientWidth * 0.42,
            workspace.clientHeight * 0.25
        );

        desktopHint.textContent =
            "Drag Secret.txt into the Recycle Bin.";

        closeWindows();
        showElement(folderWindow);

        taskStatus.textContent = "Documents";

    } else {

        showMessage(
            "Documents",
            "No additional files found."
        );
    }
});


// Close the documents window

function closeFolder() {

    hideElement(folderWindow);

    taskStatus.textContent = "Desktop";
}

document.getElementById("folder-close")
    .addEventListener("click", closeFolder);

document.getElementById("folder-ok")
    .addEventListener("click", closeFolder);


// State 4: Recycle bin interaction

// Start dragging the file

secretFile.addEventListener("dragstart", function (event) {

    if (currentStage !== 4) {

        event.preventDefault();
        return;
    }

    event.dataTransfer.setData("text/plain", "secret-file");

    event.dataTransfer.effectAllowed = "move";

    secretFile.style.opacity = "0.5";

});


// Restore the file appearance after dragging

secretFile.addEventListener("dragend", function () {

    secretFile.style.opacity = "1";

    recycleBin.classList.remove("selected");

});


// Allow the recycle bin to receive the file

recycleBin.addEventListener("dragover", function (event) {

    event.preventDefault();

    if (currentStage === 4) {

        recycleBin.classList.add("selected");

    }
});


// Remove the highlight when the file leaves

recycleBin.addEventListener("dragleave", function () {

    recycleBin.classList.remove("selected");

});


// Detect a successful drop

recycleBin.addEventListener("drop", function (event) {

    event.preventDefault();

    recycleBin.classList.remove("selected");

    const draggedFile =
        event.dataTransfer.getData("text/plain");

    if (draggedFile === "secret-file" &&
        currentStage === 4) {

        rejectFile();

    }
});


// Reject the file and count the attempts

function rejectFile() {

    if (currentStage !== 4) {
        return;
    }

    deleteAttempts++;

    fileSelected = false;

    secretFile.classList.remove("selected");

    recycleBin.classList.add("shake");

    secretFile.classList.add("bounce-back");

    secretFile.style.opacity = "1";

    setTimeout(function () {

        recycleBin.classList.remove("shake");

        secretFile.classList.remove("bounce-back");

    }, 500);


    // First two deletion attempts

    if (deleteAttempts === 1) {

        showMessage(
            "Action Denied",
            "This item cannot be deleted."
        );

        desktopHint.textContent =
            "Deletion failed. Try again.";

    } else if (deleteAttempts === 2) {

        showMessage(
            "System Error",
            "The file has been restored to the desktop."
        );

        desktopHint.textContent =
            "Try deleting the file one more time.";

    } else {

        // Third attempt unlocks display settings

        currentStage = 5;

        hideElement(secretFile);

        showMessage(
            "Recovery Complete",
            "Display Properties is now available."
        );

        desktopHint.textContent =
            "Open Settings to change the desktop.";

    }
}


// Touchscreen and keyboard alternative

secretFile.addEventListener("click", function (event) {

    if (currentStage !== 4) {
        return;
    }

    const touchDevice =
        !window.matchMedia("(hover: hover)").matches;

    if (touchDevice || event.detail === 0) {

        fileSelected = true;

        secretFile.classList.add("selected");

        desktopHint.textContent =
            "Select the Recycle Bin.";

    } else {

        desktopHint.textContent =
            "Drag Secret.txt into the Recycle Bin.";

    }
});


// Recycle bin click

recycleBin.addEventListener("click", function () {

    if (currentStage === 6) {
        return;
    }

    if (fileSelected && currentStage === 4) {

        rejectFile();

    } else if (currentStage === 4) {

        desktopHint.textContent =
            "Drag Secret.txt into the Recycle Bin.";

    } else {

        showMessage(
            "Recycle Bin",
            "The Recycle Bin is empty."
        );

    }
});


// State 5: System settings

const previewScreen =
    document.getElementById("preview-screen");

const colorButtons =
    document.querySelectorAll(".color-button");

const iconSize =
    document.getElementById("icon-size");

const randomLayout =
    document.getElementById("random-layout");

const settingsStatus =
    document.getElementById("settings-status");


// Open settings

function openSettings() {

    if (currentStage < 5) {

        showMessage(
            "Access Denied",
            "Display Properties is currently unavailable."
        );

        return;
    }

    if (currentStage === 6) {
        return;
    }

    closeWindows();

    showElement(settingsWindow);

    taskStatus.textContent = "Display Properties";
}

settings.addEventListener("click", openSettings);

document.getElementById("settings-close")
    .addEventListener("click", function () {

        hideElement(settingsWindow);

        taskStatus.textContent = "Desktop";

    });


// Select a desktop color

function selectColor(color) {

    selectedColor = color;

    previewScreen.style.backgroundColor = color;

    for (let i = 0; i < colorButtons.length; i++) {

        colorButtons[i].classList.remove("active-color");

        if (colorButtons[i].dataset.color === color) {

            colorButtons[i].classList.add("active-color");

        }
    }
}

for (let i = 0; i < colorButtons.length; i++) {

    colorButtons[i].addEventListener("click", function () {

        selectColor(this.dataset.color);

        settingsStatus.textContent =
            "Color selected. Click Apply.";

    });
}

selectColor("#008080");


// Adjust the icon size preview

iconSize.addEventListener("input", function () {

    const size = Number(iconSize.value);

    const previewFolder =
        document.querySelector(".preview-folder");

    previewFolder.style.transform =
        "scale(" + size / 40 + ")";

    settingsStatus.textContent =
        "Icon size: " + size + "px";

});


// Random desktop layout

function shuffleIcons() {

    const visibleIcons = [];

    for (let i = 0; i < desktopIcons.length; i++) {

        if (!desktopIcons[i].classList.contains("hidden")) {

            visibleIcons.push(desktopIcons[i]);

        }
    }

    const positions = [
        [0.15, 0.10],
        [0.65, 0.10],
        [0.15, 0.60],
        [0.65, 0.60]
    ];

    // Change the starting position randomly

    const startPosition =
        Math.floor(Math.random() * positions.length);

    for (let i = 0; i < visibleIcons.length; i++) {

        const position =
            positions[(i + startPosition) % positions.length];

        moveIcon(
            visibleIcons[i],
            workspace.clientWidth * position[0],
            workspace.clientHeight * position[1]
        );

    }
}


// Apply the display settings

function applySettings() {

    desktop.style.backgroundColor = selectedColor;

    const size = Number(iconSize.value);

    const pictures =
        document.querySelectorAll(".desktop-icon .icon-picture");

    for (let i = 0; i < pictures.length; i++) {

        pictures[i].style.transform =
            "scale(" + size / 40 + ")";

    }

    if (randomLayout.checked) {

        shuffleIcons();

    } else {

        defaultLayout();

    }

    settingsApplied = true;

    settingsStatus.textContent =
        "Display settings applied successfully.";

    desktopHint.textContent =
        "Open Start and select Shut Down.";

}

document.getElementById("apply-settings")
    .addEventListener("click", applySettings);


// Restore default settings

document.getElementById("restore-defaults")
    .addEventListener("click", function () {

        selectColor("#008080");

        iconSize.value = 40;

        randomLayout.checked = false;

        document.querySelector(".preview-folder")
            .style.transform = "scale(1)";

        settingsStatus.textContent =
            "Default settings selected. Click Apply.";

    });


// Apply settings and close the window

document.getElementById("settings-ok")
    .addEventListener("click", function () {

        applySettings();

        hideElement(settingsWindow);

        taskStatus.textContent = "Desktop";

    });


// Start menu

startButton.addEventListener("click", function () {

    if (currentStage === 6) {
        return;
    }

    startMenu.classList.toggle("hidden");

});

document.getElementById("menu-settings")
    .addEventListener("click", function () {

        hideElement(startMenu);

        openSettings();

    });

document.getElementById("menu-shutdown")
    .addEventListener("click", function () {

        hideElement(startMenu);

        openShutdown();

    });


// Close the Start menu when clicking the desktop

workspace.addEventListener("click", function () {

    hideElement(startMenu);

});


// State 6: Shutdown

const powerButton =
    document.getElementById("power-button");

const shutdownFill =
    document.getElementById("shutdown-fill");


// Open the shutdown window

function openShutdown() {

    if (!settingsApplied) {

        showMessage(
            "Shut Down",
            "Complete the display setup before shutting down."
        );

        return;
    }

    closeWindows();

    currentStage = 6;

    workspace.classList.add("shutting-down");

    showElement(shutdownWindow);

    taskStatus.textContent = "Shut Down";

    shutdownFill.style.width = "0%";
}


// Start the shutdown progress

function startHolding(event) {

    if (holdTimer !== null || shutdownComplete) {
        return;
    }

    event.preventDefault();

    const startTime = Date.now();

    powerButton.textContent = "Shutting Down...";

    holdTimer = setInterval(function () {

        const elapsedTime = Date.now() - startTime;

        const progress = Math.min(
            100,
            elapsedTime / 3000 * 100
        );

        shutdownFill.style.width = progress + "%";

        if (elapsedTime >= 3000) {

            clearInterval(holdTimer);

            holdTimer = null;

            finishShutdown();

        }

    }, 30);
}


// Cancel shutdown if the button is released early

function stopHolding() {

    if (shutdownComplete) {
        return;
    }

    clearInterval(holdTimer);

    holdTimer = null;

    shutdownFill.style.width = "0%";

    powerButton.textContent = "Hold to Shut Down";

}


// Mouse and touchscreen events

powerButton.addEventListener(
    "pointerdown",
    startHolding
);

window.addEventListener(
    "pointerup",
    stopHolding
);

powerButton.addEventListener(
    "pointerleave",
    stopHolding
);

powerButton.addEventListener(
    "pointercancel",
    stopHolding
);


// Keyboard alternative

powerButton.addEventListener("keydown", function (event) {

    if (event.key === " " || event.key === "Enter") {

        event.preventDefault();

        if (!event.repeat) {

            startHolding(event);

        }
    }
});

powerButton.addEventListener("keyup", function (event) {

    if (event.key === " " || event.key === "Enter") {

        stopHolding();

    }
});

window.addEventListener("blur", stopHolding);


// Complete the shutdown

function finishShutdown() {

    shutdownComplete = true;

    powerButton.textContent = "Shut Down Complete";

    shutdownFill.style.width = "100%";

    desktop.classList.add("fade-out");

    setTimeout(function () {

        hideElement(desktop);

        showElement(endScreen);

    }, 800);
}


// Cancel the shutdown window

document.getElementById("shutdown-close")
    .addEventListener("click", function () {

        if (shutdownComplete) {
            return;
        }

        stopHolding();

        hideElement(shutdownWindow);

        workspace.classList.remove("shutting-down");

        currentStage = 5;

        taskStatus.textContent = "Desktop";

    });


// Restart the experience

document.getElementById("restart-button")
    .addEventListener("click", function () {

        location.reload();

    });


// Adjust icon positions when the screen size changes

window.addEventListener("resize", function () {

    if (!desktop.classList.contains("hidden")) {

        defaultLayout();

    }
});
