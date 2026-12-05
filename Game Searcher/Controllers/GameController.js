const Model = require("../Models/gameModel");
const factory= require('./handlerFactory');
const middlewareFactory=require('./../utils/middlwareFactory');
const imageProcessing=require('./../utils/imageProcessing');

const GetGamesWeb = factory.getResource(Model);
const AddGameWeb = factory.createResource(Model);
const UpdateGameWeb = factory.updateResource(Model);
const DeleteGameWeb = factory.deleteResource(Model);

const GetGames = factory.queryAndSendResponse(Model);
const AddGame = factory.queryAndSendResponse(Model);  
const DeleteGame = factory.queryAndSendResponse(Model);
const UpdateGame = factory.queryAndSendResponse(Model);

const GetGame = factory.executeStoredProcedure(Model, 'getSingleGame');

const checkUpdates=middlewareFactory.checkUpdates('description', 'tags', 'tagsRemove', 'descriptionSubstitute');
const checkBody=middlewareFactory.checkRequiredBodyFields('name', 'description', 'release');

const uploadImages=imageProcessing.upload.fields([{name: 'gameCover', maxCount: 1}, {name:'gameImages', maxCount:5}, {name: 'pageBackground', maxCount: 1}]);
const resizeImages=imageProcessing.resizeImages('games', ['gameCover', 'gameImages', 'pageBackground'], [{x:320, y:240}, {x:510, y:290}, {x:910, y:160}], 'body','name');

module.exports={
    GetGame,
    GetGames,
    GetGamesWeb,
    AddGame,
    AddGameWeb,
    DeleteGame,
    DeleteGameWeb,
    UpdateGame,
    UpdateGameWeb,
    checkUpdates,
    checkBody,
    uploadImages,
    resizeImages
}