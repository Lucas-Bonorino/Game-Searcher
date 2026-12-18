const Controller = require('./../Controllers/GameController');
const APIF =require('./../utils/APIFeatures');

///This function is responsable for structuring the sql query string by
//processing the query object in the request
function generateFilters(query)
{
    let filters=[];

    if(query.tags){
        const tagFilters = decodeURIComponent(query.tags).toLowerCase().split(',').map(el=> el.replaceAll("+", " "));

        const tagFilterOBJ={column: 'tags', operation: '&&', value:tagFilters};

        filters.push(tagFilterOBJ);
    }

    if(query.gameName){
        const nameFilter= '%'+decodeURIComponent(query.gameName).toLowerCase().replaceAll('+', ' ')+'%';
        
        const nameFilterOBJ={column: 'game_name', operation: 'ilike', value:nameFilter};

        filters.push(nameFilterOBJ);
    }

    if(query.keywords){
        const keywords=decodeURIComponent(query.keywords).toLowerCase().split('+').map(el => "%" + el + "%");
        
        const keywordFilterOBJ={column: 'description', operation: 'ilike', value: keywords, modifier: 'ANY'};

        filters.push(keywordFilterOBJ);
    }

    if(query.release){
        Object.entries(query.release).forEach(([comparisonOperator, dateData]) => {
            let operation;

            switch (comparisonOperator) {
                case 'lt' : operation='<' ; break;
                case 'lte': operation='<='; break;
                case 'gt' : operation='>' ; break;
                case 'gte': operation='>='; break;
                case 'eq' : operation='=' ; break;
                case 'neq': operation='<>'; break;
            }
            
            const date=Date.parse(dateData)/1000;
            const dateFilterOBJ={column: 'release_date', operation: operation, value: date, modifier:"to_timestamp"};
            filters.push(dateFilterOBJ);
        });
    }

    return(filters);
}

//This function is for processing the body and 
//And generating the updates we want for the table
function generateUpdates(req)
{
    let updates=[];

    if(req.body.tagsRemove || req.body.tags){
        let newTagList = req.body.currentTags;

        if(req.body.tagsRemove){
            //corrects tags to remove sent as a string instead of an array
            if(typeof(req.body.tagsRemove) === "string"){
                req.body.tagsRemove = req.body.tagsRemove.split(",");
            }

            newTagList = newTagList.filter((value) => !req.body.tagsRemove.includes(value));
        }

        if(req.body.tags){
            //corrects tags sent as a string instead of an array
            if(typeof(req.body.tags) === "string"){
                req.body.tags = req.body.tags.split(",");
            }

            newTagList = newTagList.concat(req.body.tags.map(el => el.toLowerCase().trim()));
        }

        newTagList = new Set(newTagList);

        newTagList = [...newTagList];
        
        tagsUpdate={column:"tags", value:newTagList};

        updates.push(tagsUpdate);
    }

    if(req.body.description){
        const descriptionSubstituteUpdate={column: "description", value: req.body.description.trim()};

        updates.push(descriptionSubstituteUpdate);
    }

    if(req.body.gameCover){
        const gameCoverUpdate={column:"game_cover", value: req.body.gameCover};

        updates.push(gameCoverUpdate);
    }

    if(req.body.gameImages || req.body.imagesToExclude){
        let newImages = req.body.currentImages;

        if(req.body.gameImages){
            if(typeof(req.body.gameImages) === "string"){
                req.body.gameImages = req.body.gameImages.split(",");
            }

            newImages = (newImages) ? newImages.concat(req.body.gameImages) : req.body.gameImages;
        }

        if(req.body.imagesToExclude){
            if(typeof(req.body.imagesToExclude) === "string"){
                req.body.imagesToExclude = req.body.imagesToExclude.split(",");
            }

            newImages = newImages.filter((value) => !req.body.imagesToExclude.includes(value));
        }

        const gameImagesUpdate={column:"game_images", value: newImages};
        
        updates.push(gameImagesUpdate);
    }

    if(req.body.gamePageBackground){
        const gamePageBackgroundUpdate={column: "game_page_background", value: req.body.gamePageBackground };
        
        updates.push(gamePageBackgroundUpdate);
    }

    return(updates);
}

//This function is for processing the body and 
//Turning it into the values to insert into the table 
function generateValues(gameData)
{
    let values=[];
    let cols=[];

    if(gameData.gameName){
        values.push(APIF.Process_Sentence(gameData.gameName));
        cols.push('game_name');
    }
    
    if(gameData.tags){
        values.push(gameData.tags.replaceAll(/'['']'/g, '').split(',').map(el => el.toLowerCase()));
        cols.push('tags');
    }

    if(gameData.release){
        values.push(gameData.release);
        cols.push('release_date');
    }

    if(gameData.description){
        values.push(gameData.description.trim());
        cols.push('description');
    }

    if(gameData.gameCover){
        values.push(gameData.gameCover);
        cols.push('game_cover');
    }

    if(gameData.gameImages){
        values.push(gameData.gameImages);
        cols.push('game_images');
    }

    if(gameData.gamePageBackground){
        values.push(gameData.gamePageBackground);
        cols.push('game_page_background');
    }

    return([values, cols]);
}

//this function is responsible for getting the name of the table
//where the data is stored
function getResourceName()
{
    return('games');
}

//This function is responsable for generating the identifier which
//we'll use to query a single object we intend on updating or deleting
function generateIdentifierFilter(req)
{
    return([{column: "game_id", operation: "=", value: req.params.game}]);
}

const storedProcedureDataOrganizer = {'getSingleGame': getGameStoredProcedure, 'getGamePages' : getGamePagesNumStoredProcedure};
const storedProcedureString = {'getSingleGame': 'SELECT * FROM get_game($1)' , 'getGamePages' : 'SELECT * FROM get_num_pages($1)'}

//Returns data from stored procedure structured as a dictionary
function getStoredProcedureDataByName(storedProcedureName, req) {
    const storedProcedureData = storedProcedureDataOrganizer[storedProcedureName](req);
    
    return(storedProcedureData);
} 

function getStoredProcedureStringByName(storedProcedureName) {  
    return(storedProcedureString[storedProcedureName]);
} 

function getGameStoredProcedure(req){
    return({'id':req.params.game});
}

const defaultLimit = 32;

function getGamePagesNumStoredProcedure(req){
    //Assigns default values to query limits, if there are none
    req.query.limit ??= defaultLimit;
    req.query.page ??= 1;
   
    return({'pageSize' : req.query.limit });
}

module.exports={
    getStoredProcedureDataByName,
    getStoredProcedureStringByName,
    getResourceName,
    generateValues,
    generateFilters,
    generateUpdates,
    generateIdentifierFilter,
}
