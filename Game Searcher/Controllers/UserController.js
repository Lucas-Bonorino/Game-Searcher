const Model= require('./../Models/userModel');
const factory= require('./handlerFactory');
const middlewareFactory=require('./../utils/middlwareFactory');

const GetUserWeb=factory.getResource(Model);
const AddUserWeb=factory.createResource(Model);
const UpdateUserWeb=factory.updateResource(Model);
const DeleteUserWeb=factory.deleteResource(Model);

const GetUser=factory.queryAndStructureResponse(Model);
const AddUser=factory.queryAndStructureResponse(Model);
const UpdateUser=factory.queryAndStructureResponse(Model);
const DeleteUser=factory.queryAndStructureResponse(Model);

const GetLoggedUser=(req, res, next) => factory.sendJSONResponse(res, 200, factory.generatAnswerObj(req.user));

const checkSignupBody=middlewareFactory.checkRequiredBodyFields('email', 'name', 'password','passwordConfirmation');
const checkLoginBody=middlewareFactory.checkRequiredBodyFields('email', 'password');
const checkPasswordChangeBody=middlewareFactory.checkRequiredBodyFields('password', 'passwordConfirmation');
const checkResetPasswordBody=middlewareFactory.checkRequiredBodyFields('email');

const restrictReturns=middlewareFactory.restrictReturns('name', 'email', 'role');

const restrictSignupBody=middlewareFactory.restrictBody('name', 'email', 'password', 'passwordConfirmation');
const restrictUpdateBody=middlewareFactory.restrictBody('name', 'email');
const restrictPasswordUpdateBody=middlewareFactory.restrictBody('password', 'passwordConfirmation');
const restrictAdminUpdate=middlewareFactory.restrictBody('name', 'email', 'role');

const checkUpdate=middlewareFactory.checkUpdates('name', 'email');
const checkAdminUpdate=middlewareFactory.checkUpdates('name', 'email', 'role');

const restrictQuery=middlewareFactory.restrictQuery();
const restrictLoginQuery=middlewareFactory.restrictQuery('email');

const addEmailParam=middlewareFactory.transferDataBetweenPartFields('user', 'email', 'params', 'email');
const addQueryFromParam=middlewareFactory.transferDataBetweenPartFields('params', 'email', 'query', 'email');
const addEmailQueryFromBody=middlewareFactory.transferDataBetweenPartFields('body', 'email', 'query', 'email');
const addEmailQueryFromUser=middlewareFactory.transferDataBetweenPartFields('user', 'email', 'query', 'email');

module.exports ={
    AddUser,
    AddUserWeb,
    GetUser,
    GetUserWeb,
    UpdateUser,
    UpdateUserWeb,
    DeleteUser,
    DeleteUserWeb,
    addEmailParam,
    addEmailQueryFromUser,
    addEmailQueryFromBody,
    addQueryFromParam,
    GetLoggedUser,
    checkSignupBody,
    restrictReturns,
    checkLoginBody,
    checkPasswordChangeBody,
    checkResetPasswordBody,
    restrictSignupBody,
    restrictUpdateBody,
    restrictPasswordUpdateBody,
    restrictAdminUpdate,
    checkUpdate,
    checkAdminUpdate,
    restrictQuery,
    restrictLoginQuery
};