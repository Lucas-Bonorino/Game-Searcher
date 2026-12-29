export const Consult=(search_field)=>{
    let tagsBuffer = (search_field ==='') ? [] : search_field.split(',');
    let ProcessedTags = [];
    tagsBuffer.forEach(tag => {
        ProcessedTags.push(encodeURIComponent(tag.trim().replaceAll(/[ \t\r\n\v\f]+/g, "+")));
    });

    let queryString='?';

    if(ProcessedTags.length > 0){
        queryString += `tags=${ProcessedTags.join(',')}`;
    }
    
    queryString += `&limit=32&page=1`;

    location.assign('/results'+queryString);
}

export const AddGame=(name, description, tags, release, gameCover, pageBackgroundField, screenshotsField) =>{  
    let gameData = new FormData();
    
    document.getElementById("game-add-message-field").className = "result-message-field";

    if(name.length > 0){
        gameData.append("gameName", name);
    }
    
    if(tags.length > 0){
        gameData.append("tags", tags.replaceAll(/[^a-zA-Z0-9\s,&-]/g, ""));
    }

    gameData.append("release", release);

    if(description.length > 0){
        gameData.append("description", description);
    }

    if(gameCover){
        gameData.append("gameCover", gameCover);
    }

    if(pageBackgroundField){
        gameData.append("gamePageBackground", pageBackgroundField);
    }

    for(gameScreenshot of screenshotsField){
        gameData.append("gameImages", gameScreenshot);
    }

    fetch('api/v1/games', {
        method: "POST",
        body: gameData})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                const resultMessageField = document.getElementById("game-add-message-field");
                resultMessageField.textContent = response.message;
                resultMessageField.className = "error-field";
            }
            else {
                location.assign(`/gamePage/${response.data.resource[0].game_id}`);
            }});
} 

export const UpdateGame=(id, gameCover, gameDescription, gameScreenshots, screenshotsToExclude, tagsToAdd, tagsToRemove, backgroundFileField)=>{
    let gameData = new FormData();
    
    document.getElementById("game-edit-message-field").className = "result-message-field";

    if(gameCover){
        gameData.append("gameCover", gameCover);
    }

    if(gameDescription.length > 0){
        gameData.append("description", gameDescription);
    }

    if(gameScreenshots.length > 0){
        for(gameScreenshot of gameScreenshots){
            gameData.append('gameImages', gameScreenshot);
        }
    }

    if(screenshotsToExclude.length > 0){
        gameData.append("imagesToExclude", screenshotsToExclude);
    }

    if(tagsToAdd.length > 0){
        gameData.append("tags", tagsToAdd);
    }

    if(tagsToRemove.length > 0){
        gameData.append("tagsRemove", tagsToRemove);
    }

    if(backgroundFileField){
        gameData.append("gamePageBackground", backgroundFileField)
    }

    fetch(`/api/v1/games/${id}`, {
        method: "PATCH",
        body: gameData})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                const resultMessageField = document.getElementById("game-edit-message-field");
                resultMessageField.textContent = response.message;
                resultMessageField.className = "error-field";
            }
            else {
                location.assign(`/gamePage/${id}`);
            }});
}

export const AdvancedGameSearch = (name, keywords, tags, exactReleaseDate, minimumRelease, maximumRelease, includeAll,)=>{
    let queryString='?';
    let queries = [];
    if(name.replaceAll(/[ \t\r\n\v\f]+/g, "").length > 0){
        queries.push(`gameName=${encodeURIComponent(name.trim().replaceAll(/[ \t\r\n\v\f]+/g, "+"))}`);
    }

    if(keywords.replaceAll(/[ \t\r\n\v\f]+/g, "").length > 0){  
        queries.push(`keywords=${encodeURIComponent(keywords.replaceAll(/[ \t\r\n\v\f,]+/g, "+"))}`);
    }

    if(tags.replaceAll(/[ \t\r\n\v\f]+/g, "").length > 0){  
        let tagsBuffer = tags.split(',');
        let ProcessedTags = [];
        tagsBuffer.forEach(tag => {
            ProcessedTags.push(encodeURIComponent(tag.trim().replaceAll(/[ \t\r\n\v\f]+/g, "+")));
        });
        queries.push(`tags=${ProcessedTags.join(',')}`);
    }

    if(exactReleaseDate && exactReleaseDate.length > 0){  
        queries.push(`release[eq]=${exactReleaseDate}`);
    }

    if(minimumRelease && minimumRelease.length > 0){
        queries.push(`release[gte]=${minimumRelease}`);
    }

    if(maximumRelease && maximumRelease.length > 0){
        queries.push(`release[lte]=${maximumRelease}`);
    }

    queries.push('limit=32');
    queries.push('page=1');

    if(queries.length > 0){
        queryString += queries.join("&") + `&option=${includeAll? "ALL" : "ANY"}`;
    }    

    location.assign('/results'+queryString);
}

export const DeleteGame=(id, gameName) =>{
    let queryString=`${id}`;

    document.getElementById("game-edit-message-field").className = "result-message-field";

    queryString+=`?gameName=${encodeURIComponent(gameName.trim().replaceAll(/[ \t\r\n\v\f]+/g, "-").toLowerCase())}`;

    fetch(`/api/v1/games/${queryString}`, {
        method: "DELETE"})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                const resultMessageField = document.getElementById("game-edit-message-field");
                resultMessageField.textContent = response.message;
                resultMessageField.className = "error-field";
            }
            else {
                location.assign("/");
            }});
}

