const multer=require('multer');
const sharp=require('sharp');
const appError=require('./appError');
const catchAsyncWrapper = require('./catchAsyncWrapper');
const fs=require('node:fs/promises');
const path=require('path');

const multerStorage=multer.memoryStorage();

const multerFilter=(req, file, cb)=>{
    if(file.mimetype.startsWith('image')){
        cb(null, true);
    }
    else{
        cb(new appError('Uploaded file must be an image', 400), false);
    }
}

const upload=multer({
    storage: multerStorage,
    fileFilter: multerFilter
})

const verifyDirectory=async(dirPath)=>{
    try{
        await fs.stat(path.join(__dirname, dirPath));
    }
    catch(err){
        await fs.mkdir(path.join(__dirname, dirPath), {recursive : true});
    }
}

const resizeImage=async (imageFile,filePath,dims)=>{
    try{
        await sharp(imageFile).resize(dims).toFormat('jpeg').jpeg({quality: 90}).toFile(filePath + '.jpeg');
    }
    catch(err){
        console.log(err);
    }
}

//Deletes files, should new files exist
const deleteOutdatedFiles = (resourceName, fieldNamePairs, idFieldLocation, id) =>{
    return(catchAsyncWrapper(async (req, res, next)=>{
        //base path for files pertaining to the game
        let filePath = `public/img/${resourceName}/${req[idFieldLocation][id]}`

        await verifyDirectory('../' + filePath);
        await Promise.all(fieldNamePairs.map(async (fieldNamePair) =>{
            //if there are new images and should delete old ones
            if(req.body[fieldNamePair.newImageField]){
                let imageName = req.body[fieldNamePair.oldImageField];
                //only tries to delete file if it exists
                if(imageName && imageName.length > 0){
                    try{
                        await fs.rm(path.join(filePath, imageName+'.jpeg'));
                    }
                    catch(err){
                        console.log(`ImageProcssing:deleteOutdatedFiles no file with name ${path.join(filePath, imageName+'.jpeg')} found`);
                    }
                }
            }
        }));

        next(); 
    }));
}

const deleteNamedFiles = (resourceName, fieldNames, idFieldLocation, id) =>{
    return(catchAsyncWrapper(async (req, res, next)=>{
        //base path for files pertaining to the game
        let filePath = `public/img/${resourceName}/${req[idFieldLocation][id]}`

        await verifyDirectory('../' + filePath);
        await Promise.all(fieldNames.map(async (fieldName) =>{
            let imageNames = req.body[fieldName];
            
            if(imageNames){
                //Correction for cases where the field was sent as a string
                if(typeof(imageNames) === "string"){
                    imageNames=imageNames.split(',');
                }

                await Promise.all(imageNames.map(async (imageName) => {
                    if(imageName && imageName.length > 0){
                        try{
                            await fs.rm(path.join(filePath, imageName+'.jpeg'));
                        }
                        catch(err){
                            console.log(`ImageProcssing:deleteNamedFiles no file with name ${path.join(filePath, imageName+'.jpeg')} found`);
                        }
                }}));
            }
        }));

        next(); 
    }));
}

const CreateNamesForNewResource = (fieldNames, nameFieldLocation, name, fieldsToUploadSingleFile) => {
    return(catchAsyncWrapper(async (req, res, next)=>{
        fieldNames.forEach(fieldName => {
            if(req.files && req.files[fieldName]){
                let FileList = [];

                req.files[fieldName].forEach((File, FileIndex) =>{
                    let imageName=`${req[nameFieldLocation][name].toLowerCase().replaceAll(' ', '-')}-img-${fieldName}-${FileIndex}`;
                    FileList.push(imageName);
                });

                if(fieldsToUploadSingleFile.includes(fieldName)){
                    FileList= FileList[0];
                }

                req.body[fieldName] = FileList;
            }        
        });
        
        next();
    }));
}

//Creates names for resources during update
const CreateNamesForUpdatedResource = (resourceName, fieldNames, idFieldLocation, id, nameFieldLocation, name, fieldsToUploadSingleFile) => {
    return(catchAsyncWrapper(async (req, res, next)=>{
        let dirPath = `../public/img/${resourceName}/${req[idFieldLocation][id]}`;
        await verifyDirectory(dirPath);

        //For each field name to verify
        await Promise.all(fieldNames.map(async fieldName => {
            if(req.files && req.files[fieldName]){
                let FileList = [];

                let imageBaseName=`${req[nameFieldLocation][name].toLowerCase().replaceAll(' ', '-')}-img-${fieldName}`;
                let imageName = imageBaseName;
                let shouldVerifyFiles = true;
                let FileIndexStartNum = 0;

                //Finds the first image index available
                while(shouldVerifyFiles){
                    imageName = `${imageBaseName}-${FileIndexStartNum}`
                    try{
                        await fs.stat(path.join(__dirname, dirPath, imageName+'.jpeg'));
                        FileIndexStartNum += 1;
                    }
                    catch(err){
                        shouldVerifyFiles = false;
                    }
                }

                //Creates the name by appending the base name to the current index available
                req.files[fieldName].forEach((file, fileIndex) =>{ 
                    FileList.push(`${imageBaseName}-${FileIndexStartNum + fileIndex}`);
                });
               

                if(fieldsToUploadSingleFile.includes(fieldName)){
                    FileList= FileList[0];
                }

                req.body[fieldName] = FileList;
            }        
        }));

        console.log(req.body);
        
        next();
    }));
}

//function to resize any images that might be uploaded on forms to the api
const resizeImages=(resourceName, fieldNames, dimList, idFieldLocation, id) =>{
    return(catchAsyncWrapper(async (req, res, next)=>{
        const dirPath=`public/img/${resourceName}/${req[idFieldLocation][0][id]}`;
        await verifyDirectory('../' + dirPath);
        //For each field that has an image
        await Promise.all(fieldNames.map(async (fieldName, index)=>{
            //If there are files in the file field 
            if(req.files && req.files[fieldName]){
                //for each file
                const dims=dimList[index];

                req.files[fieldName].forEach( async(Image, ImageIndex) =>{
                    let imageName;
                    if(typeof(req.body[fieldName]) === 'string'){
                        imageName = req.body[fieldName]
                    }
                    else{
                        imageName = req.body[fieldName][ImageIndex];
                    }
                    let filePath=path.join(dirPath,imageName);
                    //Resize it and also make name verification
                    await resizeImage(Image.buffer, filePath, dims);
                });
            }
        }));
        next(); 
    }));
}

const deleteResourceFiles = (resourceName, idFieldLocation, id)=>{
    return(catchAsyncWrapper(async (req, res, next)=>{
        const dirPath=`../public/img/${resourceName}/${req[idFieldLocation][id].toLowerCase().replaceAll(' ', '-')}`;

        try{
            await fs.rm(path.join(__dirname, dirPath), {recursive: true});
        }
        catch(err){
            console.log(`ImageProcssing:deleteResourceFiles path ${path.join(__dirname, dirPath)} not found`);
        }

        next(); 
    }));
}

const loadImageFile = async(resourceName, id, fileName) =>{
    const dirPath=`../public/img/${resourceName}/${id}/${fileName}.jpeg`;
    let data = undefined;

    try{
        data = await fs.readFile(path.join(__dirname, dirPath), 'utf8');
        
    }
    catch(err){
        console.log(`ImageProcssing:loadImageFile path ${path.join(__dirname, dirPath)} not found`);
    }

    return(data);
}

module.exports={
    deleteResourceFiles,
    deleteNamedFiles,
    deleteOutdatedFiles,
    upload,
    loadImageFile,
    resizeImages,
    CreateNamesForNewResource, 
    CreateNamesForUpdatedResource
}