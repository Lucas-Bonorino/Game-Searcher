const multer=require('multer');
const appError=require('./appError');
const catchAsyncWrapper = require('./catchAsyncWrapper');
const path=require('path');
const ImageKit = require('@imagekit/nodejs');
const { toFile } = require('@imagekit/nodejs');

const multerStorage=multer.memoryStorage();
const ImageKitClient = new ImageKit({privateKey: process.env.IMAGE_KIT_PRIVATE_API_KEY});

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


const resizeImage=async (imageFile,fileName, FolderName, dims)=>{
    await ImageKitClient.files.upload({
        file: await toFile(imageFile.buffer, imageFile.originalname), //required
        fileName: fileName+'.jpeg', //required
        folder: FolderName,
        useUniqueFileName: false,
        transformation:{
            pre: `w-${dims.width},h-${dims.height},c-force`
        } 
    });
  
}

//Deletes files, should new files exist
const deleteOutdatedFiles = (resourceName, fieldNamePairs, idFieldLocation, id) =>{
    return(catchAsyncWrapper(async (req, res, next)=>{
        //base path for files pertaining to the game
        const dirPath=`/GameSearcher/${resourceName}/${req[idFieldLocation][id]}`;

        await Promise.all(fieldNamePairs.map(async (fieldNamePair) =>{
            if(req.body[fieldNamePair.newImageField] && req.body[fieldNamePair.oldImageField]){
                const FileToDeleteName = req.body[fieldNamePair.oldImageField];

                let FileAsset = await ImageKitClient.assets.list({searchQuery: `name='${FileToDeleteName}.jpeg'`, path: dirPath});

                if(FileAsset && (FileAsset.length > 0)){
                    await ImageKitClient.files.delete(FileAsset[0].fileId);
                }
            }
        }));

        next(); 
    }));
}

const deleteNamedFiles = (resourceName, fieldNames, idFieldLocation, id) =>{
    return(catchAsyncWrapper(async (req, res, next)=>{
        const dirPath=`/GameSearcher/${resourceName}/${req[idFieldLocation][id]}`;
        //base path for files pertaining to the game
        await Promise.all(fieldNames.map(async (fieldName) =>{
            const FileNames = (typeof(req.body[fieldName]) === 'string') ? req.body[fieldName].split(',') : req.body[fieldName];
            if(FileNames){
                await Promise.all(FileNames.map(async (fileName) =>{
                    let FileAsset = await ImageKitClient.assets.list({searchQuery: `name='${fileName}.jpeg'`, path: dirPath});

                    if(FileAsset && (FileAsset.length > 0)){
                        await ImageKitClient.files.delete(FileAsset[0].fileId);
                    }
                }));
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
const CreateNamesForUpdatedResource = ( fieldNames, nameFieldLocation, name, fieldsToUploadSingleFile, oldFieldNames) => {
    return(catchAsyncWrapper(async (req, res, next)=>{
        //For each field name to verify
        fieldNames.forEach( (fieldName, fieldNameIndex) => {
            if(req.files && req.files[fieldName]){
                let FileList = [];
                let imageBaseName=`${req[nameFieldLocation][name].toLowerCase().replaceAll(' ', '-')}-img-${fieldName}`;
                let imageName = imageBaseName;
                const oldFieldName = oldFieldNames[fieldNameIndex];
                let shouldVerifyFiles = (req.body[oldFieldName]) ? true : false;

                let FileIndexStartNum = 0;

                //Finds the first image index available
                while(shouldVerifyFiles){
                    imageName = `${imageBaseName}-${FileIndexStartNum}`
                    
                    if(req.body[oldFieldName].includes(imageName)){    
                        FileIndexStartNum += 1;
                    }
                    else{
                        shouldVerifyFiles = false;
                    }
                }

                //Creates the name by appending the base name to the current index available
                req.files[fieldName].forEach((file, fileIndex) =>{ 
                    FileList.push(`${imageBaseName}-${FileIndexStartNum + fileIndex}`);
                });
               
                console.log(FileList);

                if(fieldsToUploadSingleFile.includes(fieldName)){
                    FileList= FileList[0];
                }

                req.body[fieldName] = FileList;
            }        
        });
        
        next();
    }));
}

//function to resize any images that might be uploaded on forms to the api
const resizeImages=(resourceName, fieldNames, dimList, idFieldLocation, id) =>{
    return(catchAsyncWrapper(async (req, res, next)=>{
        const dirPath=`/GameSearcher/${resourceName}/${req[idFieldLocation][0][id]}`;
    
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
                    //Resize it and also make name verification
                    await resizeImage(Image,imageName, dirPath, dims);
                });
            }
        }));
        next(); 
    }));
}

const deleteResourceFiles = (resourceName, idFieldLocation, id)=>{
    return(catchAsyncWrapper(async (req, res, next)=>{
        const dirPath=`GameSearcher/${resourceName}/${req[idFieldLocation][id]}/`;

        try{
            await ImageKitClient.folder.delete({folderPath: dirPath});
        }
        catch(err){
            console.log(`ImageProcssing:deleteResourceFiles path ${path.join(__dirname, dirPath)} not found`);
        }

        next(); 
    }));
}


module.exports={
    deleteResourceFiles,
    deleteNamedFiles,
    deleteOutdatedFiles,
    upload,
    resizeImages,
    CreateNamesForNewResource, 
    CreateNamesForUpdatedResource
}