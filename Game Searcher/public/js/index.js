import { Consult, AddGame, UpdateGame, AdvancedGameSearch, DeleteGame } from "./game";
import { login, signup, logout} from "./auth";
import { changePassword, changeUserData, requirePasswordReset, resetPassword } from "./user"
import {gamePageMediaCanvasSetup, editGamePageCoverSetup, editGameScreenshotCanvasSetup, clampFileList} from "./elementManagement"

const searchButton = document.getElementById('search-button');

if(searchButton){
    searchButton.addEventListener('click', ()=> {
        let searchField = document.getElementById("search-field").value.trim();
        Consult(searchField);
    });
}

const advancedSearchButton = document.getElementById('advanced-search-button');

if(advancedSearchButton){
    advancedSearchButton.addEventListener('click', ()=> {
        location.assign('/advancedSearch');
    });
}

const advancedSearchSubmissionButton = document.getElementById('advanced-search-submission');

if(advancedSearchSubmissionButton){ 
    advancedSearchSubmissionButton.addEventListener('click', ()=> {
        let nameField = document.getElementById("name-field").value.trim();
        let keywordsField = document.getElementById("keywords-field").value.trim();
        let tagsField = document.getElementById("Tags-field").value.trim();
        let exactReleaseDate = document.getElementById("exact-release-date-field").value;
        let minimumReleaseField = document.getElementById("minimum-release-date-field").value;
        let maximumReleaseField = document.getElementById("maximum-release-date-field").value;
        let includeAllField = document.getElementById("should-use-exclusive-search-field").checked;
        AdvancedGameSearch(nameField, keywordsField,tagsField,exactReleaseDate, minimumReleaseField, maximumReleaseField, includeAllField);
    });
}

const loginButton = document.getElementById('login-submission');

if(loginButton){
    loginButton.addEventListener('click', ()=> {
        let emailField = document.getElementById("email-field").value.trim();
        let passwordField = document.getElementById("password-field").value.trim();
        login(emailField, passwordField);
    });
}

const signupButton = document.getElementById("signup-submission");

if(signupButton){
    signupButton.addEventListener('click', ()=> {
        let emailField = document.getElementById("email-field").value.trim();
        let passwordField = document.getElementById("password-field").value.trim();
        let passwordConfirmField = document.getElementById("password-confirm-field").value.trim();
        let nameField = document.getElementById("name-field").value.trim();
        signup(emailField, nameField, passwordField, passwordConfirmField);
    });
}

const addGameButton = document.getElementById("add-game-submission");

if(addGameButton){
    let screenshotsFilePicker= document.getElementById("game-screenshots-field");
    screenshotsFilePicker.addEventListener('change', () => {
        clampFileList(screenshotsFilePicker.files);
    });

    addGameButton.addEventListener('click', ()=> {
        let gameNameField = document.getElementById("name-field").value.trim();
        let descriptionField = document.getElementById("description-field").value.trim();
        let releaseDateField = document.getElementById("release-date-field").value;
        let tagsField = document.getElementById("tags-field").value.trim();
        let coverField = document.getElementById("game-cover-field").files[0];
        let pageBackgroundField = document.getElementById("game-page-background-field").files[0];
        let screenshotsField = document.getElementById("game-screenshots-field").files;
        AddGame(gameNameField, descriptionField, tagsField, releaseDateField, coverField, pageBackgroundField, screenshotsField);
    });
}

const gamePageCanvas = document.getElementById("game-page-media");

if(gamePageCanvas){
    const GameScreenshots = document.getElementById("game-screenshots");

    gamePageMediaCanvasSetup(gamePageCanvas, GameScreenshots);
}

const gameEditSubmitButton = document.getElementById("submit-game-update");

if(gameEditSubmitButton){
    const editGameCoverCanvas = document.getElementById("edit-page-game-cover");
    const editGameCoverFilePicker = document.getElementById("edit-game-page-cover-picker");
    
    editGamePageCoverSetup(editGameCoverCanvas, editGameCoverFilePicker);

    const editGameScreenshotCanvas = document.getElementById("edit-page-game-screenshots");
    const editGameScreenshotFilePicker = document.getElementById("edit-game-page-screenshot-picker");
    const screenshotListDiv = document.getElementById("edit-page-game-screenshot-list");

    editGameScreenshotCanvasSetup(editGameScreenshotCanvas, editGameScreenshotFilePicker, screenshotListDiv);

    const tagsEditEl = document.getElementById("edit-tags-field");
    const tagsDiv = document.getElementById("update-tags");

    //handler for when user enters a new tag
    tagsEditEl.addEventListener('keydown', (event)=>{
        if((event.key === "Enter") && (tagsEditEl.value.trim().length > 0)){
            const newTag = tagsEditEl.value.trim();
            tagsEditEl.value="";

            tagsEditEl.dataset.tagsIncludeList+=`,${newTag}`;  

            //Creates new div for the tag to be held
            const newTagDiv = document.createElement("div");
            newTagDiv.className = "game-tag";

            const newTagText = document.createTextNode(newTag);
            
            //Adds a delete button if user decides to remove tag
            const deleteTagButton = document.createElement("button");
            deleteTagButton.className = "delete-tag-button";

            deleteTagButton.addEventListener('click', () => {
                tagsEditEl.dataset.tagsIncludeList.replace(`,${newTag}`, "");  
                tagsDiv.removeChild(newTagDiv);
            });

            newTagDiv.appendChild(newTagText);
            newTagDiv.appendChild(deleteTagButton);
            tagsDiv.appendChild(newTagDiv);
        }
    });

    for(const tagDiv of tagsDiv.children){
        //Gets button belonging to tag, for some reason, getting the child didn't work, investigate and change to use the children
        //for better performance
        const deleteOldTagButton = document.getElementById(`${tagDiv.textContent}-exclude-button`);

        deleteOldTagButton.addEventListener('click', () =>{
            tagsDiv.dataset.tagsExcludeList+=`,${tagDiv.textContent}`;
            tagsDiv.removeChild(tagDiv);
        });
    }

    const gamePageBackgroundFilePicker = document.getElementById("edit-game-background-picker");

    gamePageBackgroundFilePicker.addEventListener('change', ()=>{
        const backgroundFile = gamePageBackgroundFilePicker.files[0];
        const backgroundBody = document.getElementById("page-background");
        backgroundBody.setAttribute('style', `background-image: url('${URL.createObjectURL(backgroundFile)}')`);
    });

    const originalDescriptionText = document.getElementById("edit-game-page-description").value.trim();

    gameEditSubmitButton.addEventListener('click', () =>{
        let descriptionField = document.getElementById("edit-game-page-description").value.trim();

        if(originalDescriptionText === descriptionField){
            descriptionField = '';
        }

        let coverField = editGameCoverFilePicker.files[0];
        let screenshotsField = editGameScreenshotFilePicker.files;
        let imagesToExcludeField = editGameScreenshotFilePicker.dataset.excludeList.trim().split(' ');
        let tagsToAdd = tagsEditEl.dataset.tagsIncludeList.replace(",", "").split(',');
        let tagsToRemove = tagsDiv.dataset.tagsExcludeList.replace(",", "").split(',');
        let backgroundFileField = gamePageBackgroundFilePicker.files[0];
        UpdateGame(gameEditSubmitButton.dataset.gameId, coverField, descriptionField, screenshotsField, imagesToExcludeField, tagsToAdd, tagsToRemove, backgroundFileField);
    }); 
}

const gameDeleteButton = document.getElementById("delete-game-button");

if(gameDeleteButton){
    const gameID = gameDeleteButton.dataset.gameId;
    const gameName = gameDeleteButton.dataset.gameName;

    gameDeleteButton.addEventListener('click', ()=>{
        DeleteGame(gameID, gameName);
    })
}

const pagesNumSelectbox = document.getElementById("result-num-selectbox");

if(pagesNumSelectbox){
    pagesNumSelectbox.addEventListener('change', (changeEvent) =>{
        const pagesNum = changeEvent.target.value;
        const currentURL = window.location.href;

        location.assign(currentURL.replaceAll(/&limit=\d*/g, `&limit=${pagesNum}`));
    });
}

const logoutTab = document.getElementById('Logout-tab');

if(logoutTab){
    logoutTab.addEventListener('click', ()=>{
        logout();
    });
}

const changePasswordButton = document.getElementById('change-password-button');

if(changePasswordButton){
    changePasswordButton.addEventListener('click', () =>{
        let password = document.getElementById("password-change-field").value;
        let passwordConfirm = document.getElementById("password-change-confirm-field").value;

        changePassword(password, passwordConfirm);
    });
}

const changeUserInfoButton = document.getElementById('change-user-info-button');

if(changeUserInfoButton){
    changeUserInfoButton.addEventListener('click', () =>{
        let currentEmail = document.getElementById("email-change-field").dataset.currentValue;
        let currentName = document.getElementById("name-change-field").dataset.currentValue;
        let newName = document.getElementById("name-change-field").value;
        let newEmail = document.getElementById("email-change-field").value;
        newName = (newName === currentName) ? undefined : newName;
        newEmail = (newEmail === currentEmail) ? undefined : newEmail;

        changeUserData(newEmail, newName);
    });
}

const forgottenPasswordButton = document.getElementById("recover-email-button");

if(forgottenPasswordButton){
    forgottenPasswordButton.addEventListener('click', ()=>{
        emailField = document.getElementById("recovery-email-field").value;
        requirePasswordReset(emailField);
    });
}

const resetPasswordButton = document.getElementById("reset-password-button");

if(resetPasswordButton){
    resetPasswordButton.addEventListener('click', ()=>{
        let password = document.getElementById("password-reset-field").value;
        let passwordConfirm = document.getElementById("password-reset-confirm-field").value;
        let token = resetPasswordButton.dataset.token;

        resetPassword(password, passwordConfirm, token);
    });
}