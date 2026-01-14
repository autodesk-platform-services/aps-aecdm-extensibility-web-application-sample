const express = require('express');
const { authRefreshMiddleware } = require('../services/aps.js');
const { getExtensibleProperties,
    updateExtensibleProperties,
    addExtensibleProperties,
    removeExtensibleProperties,
    getElementDataFromDict,
    getVersionDiff,
    getPropertyDefsCollections,
    getExtensionGroups,
    createExtensionGroup } = require('../services/aecdm.js')

const bodyParser = require('body-parser');

let router = express.Router();

router.use('/api/aecdm', authRefreshMiddleware);


router.post('/api/aecdm/getExtensibleProperties',
    bodyParser.json(), async function (req, res, next) {

        const payload = req.body.payload
        const access_token = req.internalOAuthToken.access_token
        try {
            const elementData = await getExtensibleProperties(access_token, payload)
            res.json({
                typeExtensionProperties: elementData.typeExtensionProperties,
                instanceExtensionProperties: elementData.instanceExtensionProperties,
                versionHistory: elementData.versionHistory
            });

        } catch (error) {
            console.error('getExtensibleProperties Error', {
                message: error.message,
                stack: error.stack
            });
            const statusCode = error.statusCode || error.response?.status || 500;
            res.status(statusCode).json({
                error: 'Failed to fetch extensible properties',
                code: 'EXTENSIBLE_PROPERTIES_FETCH_FAILED'
            });
            next(error);
        }
    });

router.post('/api/aecdm/getElementDataFromDict',
    bodyParser.json(), async function (req, res, next) {

        const payload = req.body.payload
        try {
            res.json(await getElementDataFromDict(payload));
        } catch (error) {
            console.error('getElementDataFromDict Error:', {
                message: error.message,
                stack: error.stack
            });
            const statusCode = error.statusCode || error.response?.status || 500;
            res.status(statusCode).json({
                error: 'Failed to fetch element data from dictionary',
                code: 'ELEMENT_DATA_FETCH_FAILED'
            });
            next(error);
        }
    });


router.post('/api/aecdm/updateExtensibleProperties', bodyParser.json(), async function (req, res, next) {

    const payload = req.body.payload
    const access_token = req.internalOAuthToken.access_token
    try {
        const elementData = await updateExtensibleProperties(access_token, payload)
        res.json({
            typeExtensionProperties: elementData.typeExtensionProperties,
            instanceExtensionProperties: elementData.instanceExtensionProperties,
            versionHistory: elementData.versionHistory
        });

    } catch (error) {
        console.error('updateExtensibleProperties Error', {
            message: error.message,
            stack: error.stack
        });
        const statusCode = error.statusCode || error.response?.status || 500;
        res.status(statusCode).json({
            error: 'Failed to update extensible properties',
            code: 'EXTENSIBLE_PROPERTIES_UPDATE_FAILED'
        });
        next(error);
    }
});

router.post('/api/aecdm/addExtensibleProperties', bodyParser.json(), async function (req, res, next) {

    const payload = req.body.payload
    const access_token = req.internalOAuthToken.access_token
    try { 

        //filter out the existing properties with this element of element type
        //because API call will refuse to add duplicate properties 
        const existingElementData = await getExtensibleProperties(access_token, payload)
        payload.toAddPropertyCount = payload.properties.length
        payload.properties = payload.properties.filter(newp => 
            payload.isType ?
            !existingElementData.typeExtensionProperties.some(existp => existp.definition.id === newp.definitionId) :
            !existingElementData.instanceExtensionProperties.some(existp => existp.definition.id === newp.definitionId)
        ); 
        payload.realNewPropertyCount = payload.properties.length

        const elementData = payload.realNewPropertyCount>0 ?
                await addExtensibleProperties(access_token, payload):existingElementData
 
       res.json({
            typeExtensionProperties: elementData.typeExtensionProperties,
            instanceExtensionProperties: elementData.instanceExtensionProperties,
            versionHistory: elementData.versionHistory,
            realNewPropertyCount: payload.realNewPropertyCount,
            toAddPropertyCount: payload.toAddPropertyCount
        });

    } catch (error) {
        console.error('addExtensibleProperties Error', {
            message: error.message,
            stack: error.stack
        });
        const statusCode = error.statusCode || error.response?.status || 500;
        res.status(statusCode).json({
            error: 'Failed to add extensible properties',
            code: 'EXTENSIBLE_PROPERTIES_ADD_FAILED'
        }); 
          next(error);
    }
   
});

router.post('/api/aecdm/removeExtensibleProperties', bodyParser.json(), async function (req, res, next) {

    const payload = req.body.payload
    const access_token = req.internalOAuthToken.access_token
    try {
        //filter out the existing properties with this element of element type
        //because API call will refuse to add duplicate properties 
        const existingElementData = await getExtensibleProperties(access_token, payload)
        payload.toRemovePropertyCount = payload.propertyDefinitionIds.length
        payload.propertyDefinitionIds = payload.propertyDefinitionIds.filter(removeId => 
            payload.isType ?
            existingElementData.typeExtensionProperties.some(existp => existp.definition.id === removeId) :
            existingElementData.instanceExtensionProperties.some(existp => existp.definition.id === removeId)
        ); 
        payload.realRemovePropertyCount = payload.propertyDefinitionIds.length

        const elementData = payload.realRemovePropertyCount>0 ?
                await removeExtensibleProperties(access_token, payload):existingElementData
 
       res.json({
            typeExtensionProperties: elementData.typeExtensionProperties,
            instanceExtensionProperties: elementData.instanceExtensionProperties,
            versionHistory: elementData.versionHistory,
            realRemovePropertyCount: payload.realNewPropertyCount,
            toRemovePropertyCount: payload.toRemovePropertyCount
        });

    } catch (error) {
        console.error('removeExtensibleProperties Error', {
            message: error.message,
            stack: error.stack
        });
        const statusCode = error.statusCode || error.response?.status || 500;
        res.status(statusCode).json({
            error: 'Failed to remove extensible properties',
            code: 'EXTENSIBLE_PROPERTIES_REMOVE_FAILED'
        }); 
          next(error);
    }
});


router.post('/api/aecdm/getVersionDiff', bodyParser.json(), async function (req, res, next) {

    const payload = req.body.payload; 
    const access_token = req.internalOAuthToken.access_token

    try {
        //get version diff  AECDM custom properties
        const response = await getVersionDiff(access_token,payload)
        res.json(response);
    } catch (error) {
        next(error);
    }
})

router.post('/api/aecdm/getPropertyDefsCollections', bodyParser.json(), async function (req, res, next) {

    const payload = req.body.payload;
    const access_token = req.internalOAuthToken.access_token

    try {
        const response = await getPropertyDefsCollections(access_token, payload.hubId)
        res.json(response);
    } catch (error) {
        next(error);
    }
})

router.post('/api/aecdm/getExtensionGroups', bodyParser.json(), async function (req, res, next) {

    const payload = req.body.payload;
    const access_token = req.internalOAuthToken.access_token

    try {
        const response = await getExtensionGroups(access_token, payload)
        res.json(response);
    } catch (error) {
        console.error('GetExtensionGroups API Error:', {
            message: error.message,
            stack: error.stack
        });
        const statusCode = error.statusCode || error.response?.status || 500;
        res.status(statusCode).json({
            error: 'Failed to fetch extension groups',
            code: 'EXTENSION_GROUPS_FETCH_FAILED'
        });
        next(error);
    }
})

router.post('/api/aecdm/createExtensionGroup', bodyParser.json(), async function (req, res, next) {

    const payload = req.body.payload;
    const access_token = req.internalOAuthToken.access_token

    try {
        const response = await createExtensionGroup(access_token, payload)
        res.json(response);
    } catch (error) {
        next(error);
    }
})

module.exports = router;
