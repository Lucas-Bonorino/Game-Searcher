const Model = require("../Models/gameModel");
const factory= require('./handlerFactory');
const middlewareFactory=require('./../utils/middlwareFactory');
const imageProcessing=require('./../utils/imageProcessing');
const catchAsyncWrapper=require('./../utils/catchAsyncWrapper');

const GetGamesWeb = factory.getResource(Model);
const AddGameWeb = factory.createResource(Model);
const UpdateGameWeb = factory.updateResource(Model);
const DeleteGameWeb = factory.deleteResource(Model);

const GetGames = factory.queryAndSendResponse(Model);
const AddGame = factory.queryAndSendResponse(Model);  
const DeleteGame = factory.queryAndSendResponse(Model);
const UpdateGame = factory.queryAndSendResponse(Model);

const GetGame = factory.executeStoredProcedure(Model, 'getSingleGame');

const checkUpdates = middlewareFactory.checkUpdates('description', 'tags', 'tagsRemove', 'gameCover', 'gamePageBackground', 'gameImages', 'imagesToExclude');
const checkBody = middlewareFactory.checkRequiredBodyFields('gameName', 'description', 'release', 'gameCover');

const uploadImages = imageProcessing.upload.fields([{name: 'gameCover', maxCount: 1}, {name:'gameImages', maxCount:5}, {name: 'gamePageBackground', maxCount: 1}]);
const resizeImages = imageProcessing.resizeImages('games', ['gameCover', 'gameImages', 'gamePageBackground'], [{x:320, y:240}, {x:510, y:290}, {x:910, y:160}], 'body','gameName');
const deleteOldImages = imageProcessing.deleteOutdatedFiles('games', [{newImageField: 'gameCover' , oldImageField: 'currentCover'},{newImageField: 'gamePageBackground' , oldImageField: 'currentBackground'}], 'body','gameName');
const deleteGameScreenshots = imageProcessing.deleteNamedFiles('games', ['imagesToExclude'], 'body', 'gameName');
const deleteAllGameImages = imageProcessing.deleteResourceFiles('games', 'query', 'gameName');

//Gets game data to edit
const IncludeCurrentGameData = catchAsyncWrapper(async(req, res, next)=>{
    const gameData = await GetGame(req, res, next);

    req.body.gameName=gameData.game_name;
    req.body.currentCover=gameData.game_cover;
    req.body.currentBackground=gameData.game_page_background;

    req.body.currentImages=gameData.game_images;
    req.body.currentTags=gameData.tags;

    next();
})

module.exports={
    GetGame,
    GetGames,
    GetGamesWeb,
    AddGame,
    AddGameWeb,
    DeleteGame,
    DeleteGameWeb,
    deleteOldImages,
    deleteGameScreenshots,
    deleteAllGameImages,
    UpdateGame,
    UpdateGameWeb,
    checkUpdates,
    checkBody,
    uploadImages,
    IncludeCurrentGameData,
    resizeImages
}