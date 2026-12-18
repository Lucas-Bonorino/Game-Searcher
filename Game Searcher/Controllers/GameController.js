const Model = require("../Models/gameModel");
const factory= require('./handlerFactory');
const middlewareFactory=require('./../utils/middlwareFactory');
const imageProcessing=require('./../utils/imageProcessing');
const catchAsyncWrapper=require('./../utils/catchAsyncWrapper');

const GetGamesWeb = factory.getResource(Model);
const AddGameWeb = factory.createResource(Model);
const UpdateGameWeb = factory.updateResource(Model);
const DeleteGameWeb = factory.deleteResource(Model);

const GetGames = factory.queryAndStructureResponse(Model);
const AddGame = factory.queryAndStructureResponse(Model);  
const DeleteGame = factory.queryAndStructureResponse(Model);
const UpdateGame = factory.queryAndStructureResponse(Model);

const GetGame = factory.executeStoredProcedure(Model, 'getSingleGame');
const GetNumPages = factory.executeStoredProcedure(Model, 'getGamePages');

const checkUpdates = middlewareFactory.checkUpdates('description', 'tags', 'tagsRemove', 'gameCover', 'gamePageBackground', 'gameImages', 'imagesToExclude');
const checkBody = middlewareFactory.checkRequiredBodyFields('gameName', 'description', 'release', 'gameCover');

const uploadImages = imageProcessing.upload.fields([{name: 'gameCover', maxCount: 1}, {name:'gameImages', maxCount:5}, {name: 'gamePageBackground', maxCount: 1}]);
const nameGameImages = imageProcessing.CreateNamesForNewResource(['gameCover', 'gameImages', 'gamePageBackground'], 'body', 'gameName', ['gameCover','gamePageBackground']);
const nameGameUpdateImages = imageProcessing.CreateNamesForUpdatedResource(['gameCover', 'gameImages', 'gamePageBackground'], 'body', 'gameName', ['gameCover','gamePageBackground'], ['currentCover', 'currentImages', 'currentBackground']);
const resizeImages = imageProcessing.resizeImages('games', ['gameCover', 'gameImages', 'gamePageBackground'], [{width:320, height:240, fit:'fill'}, {width:510, height:290, fit:'fill'}, {width:160, height:910, fit:'fill'}], 'ResAnswerData','game_id');
const deleteOldImages = imageProcessing.deleteOutdatedFiles('games', [{newImageField: 'gameCover' , oldImageField: 'currentCover'},{newImageField: 'gamePageBackground' , oldImageField: 'currentBackground'}], 'params','game');
const deleteGameScreenshots = imageProcessing.deleteNamedFiles('games', ['imagesToExclude'], 'params', 'game');
const deleteAllGameImages = imageProcessing.deleteResourceFiles('games', 'params', 'game');

//Gets game data to edit
const IncludeCurrentGameData = catchAsyncWrapper(async(req, res, next)=>{
    const gameData = req.ResAnswerData[0];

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
    nameGameImages,
    nameGameUpdateImages,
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
    resizeImages,
    GetNumPages
}