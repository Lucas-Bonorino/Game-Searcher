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
const resizeImages = imageProcessing.resizeImages('games', ['gameCover', 'gameImages', 'gamePageBackground'], [{x:320, y:240}, {x:510, y:290}, {x:910, y:160}], 'params','game');
const deleteOldImages = imageProcessing.deleteOutdatedFiles('games', [{newImageField: 'gameCover' , oldImageField: 'currentCover'},{newImageField: 'gamePageBackground' , oldImageField: 'currentBackground'}], 'params','game');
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

const GetGameImages = catchAsyncWrapper(async(req, res, next)=>{
    const gameData = await GetGame(req, res, next);

    let GameFormData = new FormData();

    const CoverFile = imageProcessing.loadImageFile('games', req.params.game, gameData.game_cover);
    if(CoverFile){
        GameFormData.append('GameCover', CoverFile);
    }

    const BackgroundFile = imageProcessing.loadImageFile('games', req.params.game, gameData.game_page_background);
    if(BackgroundFile){
        GameFormData.append('GameBackground', BackgroundFile)
    }

    gameData.game_images.forEach(gameImage => {
        const gameScreenshot = imageProcessing.loadImageFile('games', req.params.game, gameImage);
        if(gameScreenshot){
            GameFormData.append('gameScreenhots', gameScreenshot);
        }
    });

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
    GetGameImages,
    resizeImages
}