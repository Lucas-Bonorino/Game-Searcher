const catchAsyncWrapper = require("../utils/catchAsyncWrapper");
const queryWrapper = require("./../utils/queryWrapper");
const appError= require('./../utils/appError');

const sendJSONResponse=(res, statusCode, answerObject)=>{
    res.status(statusCode).json(answerObject);
}

const generatAnswerObj=(resourceData, token)=>{
    if(token){
        return({status:"success", token, data: {resource: resourceData}});
    }

    return({status:"success",data: {resource: resourceData}});
}

const getResource = Model => catchAsyncWrapper(async (req, res, next)=>{
    const queryOBJ=new queryWrapper(Model.getResourceName());
    const filters= Model.generateFilters(req.query);
 
    queryOBJ.Read(req.validCols).addFilters(filters, req.query.option).Sort(req.query.sort).Order(req.query.order).Limit(req.query.limit).Paginate(req.query.page, req.query.limit).endQuery();

    const resource=await queryOBJ.Query();

    return(resource);
})

const createResource= Model => catchAsyncWrapper(async (req, res, next)=>{
    const queryOBJ=new queryWrapper(Model.getResourceName());
    const [values, cols]=Model.generateValues(req.body);

    queryOBJ.Create(cols).addValues(values).Returning(req.validCols).endQuery();

    const createdResource= await queryOBJ.Query();

    return(createdResource);
})

const updateResource= Model=>catchAsyncWrapper(async (req, res, next)=>{
    const queryOBJ=new queryWrapper(Model.getResourceName());

    const updates = Model.generateUpdates(req);
    queryOBJ.Update().addUpdates(updates).addFilters(Model.generateIdentifierFilter(req)).Returning(req.validCols).endQuery();

    const updatedResource = await queryOBJ.Query();

    return(updatedResource);
})

const deleteResource= Model=>catchAsyncWrapper(async (req, res, next)=>{
    const queryOBJ=new queryWrapper(Model.getResourceName());

    queryOBJ.Delete().addFilters(Model.generateIdentifierFilter(req)).Returning(req.validCols).endQuery();

    const deletedResource = await queryOBJ.Query();

    return(deletedResource);
})

const functionByMethod={get: getResource, post: createResource, patch: updateResource, delete: deleteResource};
const statusByMethod={get:200, post: 201, patch:201, delete:201 };
const errorCodeByMethod={get: 400, post: 409, patch: 422, delete: 422}

const sendResponse = catchAsyncWrapper(async (req,res, next)=>{
    const statusCode = req.ResStatus;
    const answerObject = generatAnswerObj(req.ResAnswerData, req.ResToken);
    
    sendJSONResponse(res, statusCode, answerObject);
})

const queryAndStructureResponse=(Model) =>catchAsyncWrapper(async (req,res, next)=>{
    const queryFunction=functionByMethod[req.method.toLowerCase()](Model);
    const queryResponse=await queryFunction(req, res, next);
       
    if(!queryResponse.succeded){
        const errorCode=errorCodeByMethod[req.method.toLowerCase()];
        return(next(new appError(queryResponse.data, errorCode, 'fail')));
    }
    else if(!queryResponse.data.length){
        return(next(new appError("Resource not found", 404, 'fail')));
    }

    req.ResStatus=statusByMethod[req.method.toLowerCase()];
    req.ResAnswerData=queryResponse.data;

    next();
})

const executeStoredProcedure=(Model, storedProcedureName) =>catchAsyncWrapper(async (req,res, next)=>{
    const storedProcedureData = Model.getStoredProcedureDataByName(storedProcedureName, req);

    const queryOBJ=new queryWrapper(Model.getResourceName());
    const storedProcedureString = Model.getStoredProcedureStringByName(storedProcedureName);
    queryOBJ.structureStoredProcedure(storedProcedureString, storedProcedureData);

    const storedProcedureResponse = await queryOBJ.Query();

    if(!storedProcedureResponse.succeded){
        const errorCode=errorCodeByMethod[req.method.toLowerCase()];
        return(next(new appError(storedProcedureResponse.data, errorCode, 'fail')));
    }
    else if(!storedProcedureResponse.data.length){
        return(next(new appError("Resource not found", 404, 'fail')));
    }

    req.ResStatus=statusByMethod[req.method.toLowerCase()];
    req.ResAnswerData=storedProcedureResponse.data;

    next();
})

module.exports={
    executeStoredProcedure,
    getResource,
    updateResource,
    deleteResource, 
    createResource,
    sendJSONResponse,
    queryAndStructureResponse,
    sendResponse,
    generatAnswerObj
}