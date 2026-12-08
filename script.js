
// Get page elements

const bootScreen = document.getElementById("boot-screen");
const bootFill = document.getElementById("boot-fill");

const desktop = document.getElementById("desktop");
const workspace = document.getElementById("workspace");
const desktopHint = document.getElementById("desktop-hint");

const computer = document.getElementById("computer");
const folder = document.getElementById("folder");
const recycleBin = document.getElementById("recycle-bin");
const documentFile = document.getElementById("document-file");

const computerWindow = document.getElementById("computer-window");
const folderWindow = document.getElementById("folder-window");
const shutdownWindow = document.getElementById("shutdown-window");

const startButton = document.getElementById("start-button");
const startMenu = document.getElementById("start-menu");
const menuShutdown = document.getElementById("menu-shutdown");

const taskStatus = document.getElementById("task-status");
const systemClock = document.getElementById("system-clock");

const powerButton = document.getElementById("power-button");
const shutdownFill = document.getElementById("shutdown-fill");

const endScreen = document.getElementById("end-screen");


// Variables

let currentStage = 1;
let folderAttempts = 0;
let deleteAttempts = 0;

let fileSelected = false;

let holdTimer = null;
let shutdownComplete = false;


// Show and hide elements

function show(element) {
    element.classList.remove("hidden");
}

function hide(element) {
    element.classList.add("hidden");
}


// Close windows

function closeWindows() {

    hide(computerWindow);
    hide(folderWindow);

    taskStatus.textContent = "Desktop";

}


// State 1: Boot Screen

let bootProgress = 0;

const bootTimer = setInterval(function () {

    bootProgress += 5;

    bootFill.style.width = bootProgress + "%";

    if (bootProgress >= 100) {

        clearInterval(bootTimer);

        setTimeout(function () {

            hide(bootScreen);
            show(desktop);

            currentStage = 2;

        }, 300);

    }

}, 100);


// State 2: Normal Desktop

computer.addEventListener("click", function () {

    if (currentStage === 5) {
        return;
    }

    closeWindows();

    show(computerWindow);

    taskStatus.textContent = "My Computer";

});

document.getElementById("computer-close")
    .addEventListener("click", closeWindows);


// System Clock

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

    systemClock.textContent =
        hours + ":" + minutes + " " + period;

}

updateClock();

setInterval(updateClock, 1000);


// State 3: Runaway Folder

function moveFolder() {

    if (folderAttempts >= 3 || currentStage > 3) {
        return;
    }

    currentStage = 3;

    let folderPosition = folder.getBoundingClientRect();
    let workspacePosition = workspace.getBoundingClientRect();

    if (folderAttempts === 0) {

        folder.style.position = "absolute";

        folder.style.left =
            folderPosition.left - workspacePosition.left + "px";

        folder.style.top =
            folderPosition.top - workspacePosition.top + "px";

        // Apply the starting position

        folder.offsetWidth;

    }

    folderAttempts++;

    let width = workspace.clientWidth;
    let height = workspace.clientHeight;

    let x;
    let y;

    if (folderAttempts === 1) {

        x = width * 0.75;
        y = height * 0.12;

    } else if (folderAttempts === 2) {

        x = width * 0.40;
        y = height * 0.60;

    } else {

        x = width * 0.75;
        y = height * 0.40;

    }

    // Keep the folder inside the screen

    let maxX = Math.max(
        0,
        width - folder.offsetWidth - 10
    );

    let maxY = Math.max(
        0,
        height - folder.offsetHeight - 50
    );

    x = Math.max(0, Math.min(x, maxX));
    y = Math.max(0, Math.min(y, maxY));

    folder.style.left = x + "px";
    folder.style.top = y + "px";

}


// Move the folder when the mouse approaches

folder.addEventListener("mouseenter", function () {

    if (window.matchMedia("(hover: hover)").matches) {

        moveFolder();

    }

});


// Open the folder

folder.addEventListener("click", function () {

    if (currentStage === 5) {
        return;
    }

    if (folderAttempts < 3) {

        moveFolder();
        return;

    }

    closeWindows();

    show(folderWindow);

    taskStatus.textContent = "My Documents";

    if (currentStage < 4) {

        currentStage = 4;

        show(documentFile);

        if (window.matchMedia("(hover: hover)").matches) {

            desktopHint.textContent =
                "Drag Document.txt into the Recycle Bin.";

        } else {

            desktopHint.textContent =
                "Select Document.txt, then select Recycle Bin.";

        }

    }

});


// Close Documents Window

document.getElementById("folder-close")
    .addEventListener("click", closeWindows);

document.getElementById("folder-ok")
    .addEventListener("click", closeWindows);


// State 4: Recycle Bin

documentFile.addEventListener("dragstart", function (event) {

    if (currentStage !== 4) {

        event.preventDefault();
        return;

    }

    event.dataTransfer.setData("text/plain", "document-file");

    event.dataTransfer.effectAllowed = "move";

    documentFile.style.opacity = "0.5";

});


// Restore the document appearance

documentFile.addEventListener("dragend", function () {

    documentFile.style.opacity = "1";

    recycleBin.classList.remove("selected");

});


// Allow dropping

recycleBin.addEventListener("dragover", function (event) {

    if (currentStage === 4) {

        event.preventDefault();

        recycleBin.classList.add("selected");

    }

});


// Remove the highlight

recycleBin.addEventListener("dragleave", function () {

    recycleBin.classList.remove("selected");

});


// Detect the dropped document

recycleBin.addEventListener("drop", function (event) {

    event.preventDefault();

    recycleBin.classList.remove("selected");

    let draggedFile =
        event.dataTransfer.getData("text/plain");

    if (draggedFile === "document-file" &&
        currentStage === 4) {

        rejectFile();

    }

});


// Recycle Bin rejects the document

function rejectFile() {

    if (currentStage !== 4) {
        return;
    }

    deleteAttempts++;

    fileSelected = false;

    documentFile.classList.remove("selected");

    documentFile.style.opacity = "1";

    recycleBin.classList.add("shake");

    setTimeout(function () {

        recycleBin.classList.remove("shake");

    }, 400);


    if (deleteAttempts < 3) {

        desktopHint.textContent =
            "Unable to delete the file. Try again.";

    } else {

        menuShutdown.disabled = false;

        desktopHint.textContent =
            "Open Start and select Shut Down.";

    }

}


// Touchscreen and keyboard alternative

documentFile.addEventListener("click", function (event) {

    if (currentStage !== 4) {
        return;
    }

    let touchDevice =
        !window.matchMedia("(hover: hover)").matches;

    if (touchDevice || event.detail === 0) {

        fileSelected = true;

        documentFile.classList.add("selected");

        desktopHint.textContent =
            "Select the Recycle Bin.";

    }

});

recycleBin.addEventListener("click", function () {

    if (fileSelected && currentStage === 4) {

        rejectFile();

    }

});


// Start Menu

startButton.addEventListener("click", function () {

    if (currentStage === 5) {
        return;
    }

    startMenu.classList.toggle("hidden");

});

document.getElementById("menu-documents")
    .addEventListener("click", function () {

        hide(startMenu);

        folder.click();

    });

workspace.addEventListener("click", function () {

    hide(startMenu);

});


// State 5: Shutdown

menuShutdown.addEventListener("click", function () {

    if (deleteAttempts < 3) {
        return;
    }

    hide(startMenu);

    closeWindows();

    currentStage = 5;

    workspace.classList.add("shutting-down");

    show(shutdownWindow);

    taskStatus.textContent = "Shut Down";

});


// Start holding the power button

function startHolding(event) {

    if (currentStage !== 5 ||
        holdTimer !== null ||
        shutdownComplete) {

        return;

    }

    event.preventDefault();

    let startTime = Date.now();

    powerButton.textContent = "Shutting Down...";

    holdTimer = setInterval(function () {

        let elapsedTime = Date.now() - startTime;

        let progress = Math.min(
            elapsedTime / 3000 * 100,
            100
        );

        shutdownFill.style.width = progress + "%";

        if (elapsedTime >= 3000) {

            clearInterval(holdTimer);

            holdTimer = null;

            shutdownComplete = true;

            hide(desktop);
            show(endScreen);

        }

    }, 50);

}


// Cancel when the button is released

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

powerButton.addEventListener("pointerdown", startHolding);

window.addEventListener("pointerup", stopHolding);

powerButton.addEventListener("pointerleave", stopHolding);

powerButton.addEventListener("pointercancel", stopHolding);

window.addEventListener("blur", stopHolding);


// Keyboard events

powerButton.addEventListener("keydown", function (event) {

    if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();

        if (!event.repeat) {

            startHolding(event);

        }

    }

});

powerButton.addEventListener("keyup", function (event) {

    if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();

        stopHolding();

    }

});

powerButton.addEventListener("blur", stopHolding);


// Cancel Shutdown

document.getElementById("shutdown-close")
    .addEventListener("click", function () {

        stopHolding();

        hide(shutdownWindow);

        workspace.classList.remove("shutting-down");

        currentStage = 4;

        taskStatus.textContent = "Desktop";

    });


// Restart the website

document.getElementById("restart-button")
    .addEventListener("click", function () {

        location.reload();

    });


// Keep the folder inside the screen after resizing

window.addEventListener("resize", function () {

    if (folderAttempts > 0 &&
        !desktop.classList.contains("hidden")) {

        let maxX = Math.max(
            0,
            workspace.clientWidth - folder.offsetWidth - 10
        );

        let maxY = Math.max(
            0,
            workspace.clientHeight - folder.offsetHeight - 50
        );

        folder.style.left =
            Math.max(0, Math.min(folder.offsetLeft, maxX)) + "px";

        folder.style.top =
            Math.max(0, Math.min(folder.offsetTop, maxY)) + "px";

    }

});
