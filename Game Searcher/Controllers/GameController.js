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

const checkUpdates = middlewareFactory.checkUpdates('description', 'tags', 'tagsRemove', 'gameCover', 'gamePageBackground', 'gameImages', 'imagesToExclude');
const checkBody = middlewareFactory.checkRequiredBodyFields('gameName', 'description', 'release', 'gameCover');

const uploadImages = imageProcessing.upload.fields([{name: 'gameCover', maxCount: 1}, {name:'gameImages', maxCount:5}, {name: 'gamePageBackground', maxCount: 1}]);
const nameGameImages = imageProcessing.CreateNamesForNewResource(['gameCover', 'gameImages', 'gamePageBackground'], 'body', 'gameName', ['gameCover','gamePageBackground']);
const nameGameUpdateImages = imageProcessing.CreateNamesForUpdatedResource('games',['gameCover', 'gameImages', 'gamePageBackground'], 'params', 'game', 'body', 'gameName', ['gameCover','gamePageBackground']);
const resizeImages = imageProcessing.resizeImages('games', ['gameCover', 'gameImages', 'gamePageBackground'], [{width:320, height:240, fit:'fill'}, {width:510, height:290, fit:'fill'}, {width:160, height:910, fit:'fill'}], 'ResAnswerData','game_id');
const deleteOldImages = imageProcessing.deleteOutdatedFiles('games', [{newImageField: 'gameCover' , oldImageField: 'currentCover'},{newImageField: 'gamePageBackground' , oldImageField: 'currentBackground'}], 'params','game');
const deleteGameScreenshots = imageProcessing.deleteNamedFiles('games', ['imagesToExclude'], 'params', 'game');
const deleteAllGameImages = imageProcessing.deleteResourceFiles('games', 'params', 'game');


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

const GetGameImages = catchAsyncWrapper(async(req, res, next)=>{
    const gameData = await GetGame(req, res, next);

    let GameFormData = new FormData();

    const CoverFile = await imageProcessing.loadImageFile('games', req.params.game, gameData.game_cover);
    if(CoverFile){
        GameFormData.append('GameCover', CoverFile);
    }

    const BackgroundFile = await imageProcessing.loadImageFile('games', req.params.game, gameData.game_page_background);
    if(BackgroundFile){
        GameFormData.append('GameBackground', BackgroundFile)
    }

    await Promise.all(gameData.game_images.map(async gameImage => {
        const gameScreenshot = await imageProcessing.loadImageFile('games', req.params.game, gameImage);
        if(gameScreenshot){
            GameFormData.append('gameScreenhots', gameScreenshot);
        }
    }));

    const answerObject = {status: 'sucess', formData : Object.fromEntries(GameFormData)};

    factory.sendJSONResponse(res, 200, answerObject);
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
    GetGameImages,
    resizeImages
}