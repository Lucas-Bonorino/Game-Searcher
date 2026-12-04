export const Consult=(search_field)=>{
    let tags=search_field.replaceAll(/[ \t\r\n\v\f]+/g, "+");

    let plusLen=tags.replaceAll(/[^+]/g, "").length;

    let queryString='';
  
    if(plusLen!==tags.length)
        queryString=`?tags=${tags}`;

    location.assign('/results'+queryString);
}

export const AddGame=(name, description, tags, release, gameCover) =>{  
    let gameData = new FormData();
    
    gameData.append("name", name);
    gameData.append("tags", tags.replaceAll(/[^a-zA-Z0-9\s,&-]/g, ""));
    gameData.append("release", release);
    gameData.append("description", description);
    gameData.append("gameCover", gameCover);

    fetch('api/v1/games', {
        method: "POST",
        body: gameData})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                console.log(response.message);
            }
            else {
                location.assign("/");
            }});
} 