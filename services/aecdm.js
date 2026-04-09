/////////////////////////////////////////////////////////////////////
// Copyright (c) Autodesk, Inc. All rights reserved
// Written by Developer Acvocacy and Support
//
// Permission to use, copy, modify, and distribute this software in
// object code form for any purpose and without fee is hereby granted,
// provided that the above copyright notice appears in all copies and
// that both that copyright notice and the limited warranty and
// restricted rights notice below appear in all supporting
// documentation.
//
// AUTODESK PROVIDES THIS PROGRAM "AS IS" AND WITH ALL FAULTS.
// AUTODESK SPECIFICALLY DISCLAIMS ANY IMPLIED WARRANTY OF
// MERCHANTABILITY OR FITNESS FOR A PARTICULAR USE.  AUTODESK, INC.
// DOES NOT WARRANT THAT THE OPERATION OF THE PROGRAM WILL BE
// UNINTERRUPTED OR ERROR FREE.
/////////////////////////////////////////////////////////////////////
const { query } = require('express');
const { get, post, patch } = require('./fetch_common');
const { all } = require('axios');
const service = module.exports = {};

const endpoint = `https://developer.api.autodesk.com/aec/beta/graphql`
//const endpoint = `https://developer-stg.api.autodesk.com/aec/graphql`
//const endpoint = `https://developer.api.autodesk.com/aec/graphql`

// Store element info and properties in memory for simplicity
// Database will be the best option for production
// schema:
// {
//   externalId:{elementData}
// }
// 
var elementDataDict = {};

//#region Group of GraphQL API Calls
const getHubs = async (token) => {

  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
                  query GetHubs {
                      hubs {
                        pagination {
                          cursor
                        }
                        results {
                          name
                          id
                          alternativeIdentifiers{
                            dataManagementAPIHubId
                          }
                        }
                      }
                  }
                `
  }
  const response = await post(endpoint, headers, JSON.stringify(body))
  return response?.data?.hubs?.results || [];
};

const getProjects = async (token, hubId) => {

  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
                 query GetProjects($hubId: ID!) {
                  projects(hubId: $hubId ) {
                    pagination {
                      cursor
                    }
                    results {
                      id
                      name
                      alternativeIdentifiers{
                        dataManagementAPIProjectId
                      }
                    }
                  }
              }
                `   ,
    variables: {
      hubId: hubId
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))
  return response?.data?.projects?.results || [];

};


const getElementGroupsByProject = async (token, projectId, fileUrn) => {

  //extension groups with this design group have the same versionId
  //With current API, we have to filter out which is design group. 

  //Get all the element groups in a folder or project or hub.  
  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
           query GetElementGroupsByProject($projectId: ID!,$fileUrn: [String!]) {
                elementGroupsByProject(projectId: $projectId,filter: {fileUrn:$fileUrn}) {
                  pagination {
                    cursor
                  }
                  results{
                    name
                    id 
                    components{
                      results{
                        ... on ExtensionComponent{
                          elementGroup{
                            id
                            name
                          }
                        }
                      }
                    }
                    
                  }
          }
        } 
      `   ,
    variables: {
      projectId: projectId,
      fileUrn: [fileUrn]
    }
  }
  let response = await post(endpoint, headers, JSON.stringify(body))
  return response?.data?.elementGroupsByProject?.results || []
};

const getElements = async (token, elementGroupId, externalId) => {

  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
               query GetElementsByElementGroup($elementGroupId: ID!, $filter: ElementFilterInput ) {
                elementsByElementGroup(elementGroupId: $elementGroupId, filter: $filter ) {
                  results{
                      name
                      id 
                        properties(filter:{names:["Family Name"]}) {
                              results {
                                name
                                value 
                              }
                            }
                      references(filter:{names:["Type"]}){ 
                          results{
                            displayValue 
                          }
                        }
                  }
                }
              }
                `   ,
    variables: {
      elementGroupId: elementGroupId,
      filter: { properties: { name: "External ID", value: externalId } }
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))

  return response?.data?.elementsByElementGroup?.results || []

};

const getTypeElements = async (token, elementGroupId, name, familyName) => {

  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
               query GetElementsByElementGroup($elementGroupId: ID!, $filter: ElementFilterInput ) {
                  elementsByElementGroup(elementGroupId: $elementGroupId, filter: $filter ) {
                  results{
                    name
                    id  
                  }
                }
              }
                `   ,
    variables: {
      elementGroupId: elementGroupId,
      filter: { query: `'property.name.Element Context'==Type and 'property.name.Element Name'=='${name}' and 'property.name.Family Name'=='${familyName}'` }
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))

  return response?.data?.elementsByElementGroup?.results || []

};

const getExtensionPropertiesOfElements = async (token, aecElementId) => {

  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
                  query ListExtensionProperties($elementIds: [ID!]!) {
    associatedElementsByElements(elementIds: $elementIds) {
        results {
        id
        name
        elementGroup{
            id
        }
        properties {
            results {
            name
            value
             definition{
                id
                name
                specification
                units{
                              id
                              name
                          }
            }
            }
        }
        }
    }
    }
                `   ,
    variables: {
      elementIds: [aecElementId]
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))
  return response?.data?.associatedElementsByElements?.results || []
};

const updateExtensionPropertiesOfElements = async (token, aecElementId, extensionGroupId, properties) => {

  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
            mutation updateExtensionPropertiesOnElements($input: UpdateExtensionPropertiesInput!) {
                updateExtensionPropertiesOnElements(input: $input) {
                    elements {
                        id 
                        name
                    }
                }
            } 
                `   ,
    variables: {
      input: {
        targets: [{
          elementIds: [aecElementId],
          extensionGroupId: extensionGroupId,
        }],
        properties: properties
      }
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))
  if (response) {
    return response.data.updateExtensionPropertiesOnElements.elements
  } else {
    return null
  }
};

const addExtensionPropertiesToElements = async (token, aecElementId, extensionGroupId, properties) => {

  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
             mutation addExtensionPropertiesToElements($input: AddExtensionPropertiesInput!) {
                addExtensionPropertiesToElements(input: $input) {
                    elements {
                        id 
                        name,
                         properties {
                          results {
                              name
                              value
                              definition{
                                id
                                specification
                                units{
                                    id
                                    name
                                }
                              }
                          }
                        }
                    }
                }
            }
                `   ,
    variables: {
      input: {
        targets: [{
          elementIds: [aecElementId],
          extensionGroupId: extensionGroupId,
        }],
        properties: properties
      }
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))
  if (response) {
    return response.data.addExtensionPropertiesToElements.elements
  } else {
    return null
  }
};

const removeExtensionPropertiesToElements = async (token, aecElementId, extensionGroupId, propertyDefinitionIds) => {

  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
            mutation RemoveExtensionProperties($input: RemoveExtensionPropertiesInput!) {
                removeExtensionPropertiesFromElements(input: $input) {
                    elements {
                        id 
                        name,
                         properties {
                          results {
                              name
                              value
                          }
                        }
                    }
                }
            } 
                `   ,
    variables: {
      input: {
        targets: [{
          elementIds: [aecElementId],
          extensionGroupId: extensionGroupId,
        }],
        propertyDefinitionIds: propertyDefinitionIds
      }
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))
  if (response) {
    return response.data.removeExtensionPropertiesFromElements.elements
  } else {
    return null
  }
};

const getVersionHistory = async (token, designGroupId, extensionGroupId) => {

  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
               query listEG ($elementGroupIds: [ID!]!, $pagination: PaginationInput) {
    associatedElementGroupsByGroup(elementGroupIds: $elementGroupIds, pagination: $pagination) {
        results {
            name
            id
            components {
                
                results {
                    
                    ... on ExtensionComponent {
                        elementGroup {
                            id
                            createdOn
                        }
                    }
                }
            }
          version{
            versionNumber
            createdOn
            createdBy{
                firstName
            }
              
          }
          
          versionHistory{
            id
            versions{
              results{
                versionNumber
                createdOn
                   createdBy{
                firstName
            }
                
              }
            }
          }
        }
    }
}
                `   ,
    variables: {
      elementGroupIds: [designGroupId]
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))
  if (response) {
    return response.data.associatedElementGroupsByGroup.results.find(i => i.id == extensionGroupId).versionHistory.versions.results
  } else {
    return null
  }
};

const diffElementGroupByVersionWithLatest = async (token, extensionGroupId, versionNumberToCompare) => {

  const headers = {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
               query diffElementGroupByVersionWithLatest($elementGroupId: ID!, $startVersion: Int, $changeFilter:[DifferenceType]) {
        diffElementGroupByVersionWithLatest(elementGroupId: $elementGroupId, startVersion: $startVersion, changeFilter:$changeFilter) {
            pagination{
                pageSize
                cursor
            }
            result{
                type
                element{
                    id
                    name
                    
                }
                differences {
                    pagination{
                        cursor
                        pageSize
                    }
                    results{
                        type
                        oldItem{
                            name
                            value
                            definition{
                                id
                            }
                            
                        }
                         item{
                            name
                            value
                           definition{
                                id
                            }
                        }
                    }
                }

            }

    }
}
                `   ,
    variables: {
      elementGroupId: extensionGroupId,
      startVersion: versionNumberToCompare,
      changeFilter: ["MODIFICATION"]
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))
  if (response && response.data?.diffElementGroupByVersionWithLatest) {
    return response.data.diffElementGroupByVersionWithLatest.result
  } else {
    return null
  }
};


//#endregion

//#region helper functions

//
const elementKeyinDict = (extensionGroupId, externalId) => {
  //extensionGroup is unique for a design group
  //externalId is unique for an element in a design group
  return `${extensionGroupId}|${externalId}`
}

const getHubProjectDesignIds = async (access_token, payload) => {

  console.log(' getting hub...')
  const hubs = await getHubs(access_token)
  const aecDMHubId = hubs.find(i => i.alternativeIdentifiers.dataManagementAPIHubId == payload.hubId).id

  console.log(' getting project...')
  const projects = await getProjects(access_token, aecDMHubId)
  const aecDMProjectId = projects.find(i => i.alternativeIdentifiers.dataManagementAPIProjectId == payload.projectId).id

  console.log(' getting design group...')
  const elementGroups = await getElementGroupsByProject(access_token, aecDMProjectId, payload.itemId)
  let aecDMDesignId = null
  elementGroups.forEach(g => {
    // Find the first component with an empty elementGroup (i.e., {})
    const emptyElementGroupComponent = g.components.results.find(component =>
      !component.elementGroup || Object.keys(component.elementGroup).length === 0
    );
    // If a component with an empty elementGroup is found, store the group id 
    if (emptyElementGroupComponent) {
      aecDMDesignId = g.id
    }
  });

  Object.assign(payload, { aecDMHubId, aecDMProjectId, aecDMDesignId });

  return payload
}

const getElementAndTypeIds = async (access_token, payload) => {

  console.log(' getting element...')
  const elements = await getElements(access_token, payload.aecDMDesignId, payload.externalId)
  const aecElementId = elements && elements.length > 0 ? elements[0].id : null
  const familyName = elements && elements.length > 0 ? elements[0].properties.results[0].value : null

  //get Type element
  const type_name = elements[0].references.results[0].displayValue
  //get element id of type
  console.log(' getting element type...')
  const typeElements = await getTypeElements(access_token, payload.aecDMDesignId, type_name, familyName)
  const aecTypeElementId = typeElements && typeElements.length > 0 ? typeElements[0].id : null

  Object.assign(payload, { aecElementId, aecTypeElementId });

  return payload
}

// #endregion

//#region services calls

service.getExtensibleProperties = async (access_token, payload) => {

  console.log('----Get Element Extensible Properties BEGING----')

  const elementKey = elementKeyinDict(payload.extensionGroupId, payload.externalId)
  var elementData = elementDataDict.hasOwnProperty(elementKey)
    ? elementDataDict[elementKey]
    : await getElementAndTypeIds(access_token, await getHubProjectDesignIds(access_token, payload));

  console.log(` getting extension properties of type...${elementData.aecTypeElementId}`)
  const typeExtensionElements =
    await getExtensionPropertiesOfElements(access_token, elementData.aecTypeElementId)
  //find properties with this extension group id
  const typeExtension = typeExtensionElements.find(i => i.elementGroup.id == payload.extensionGroupId)
  elementData.typeExtensionProperties =
    typeExtension ? typeExtension.properties.results : []

  console.log(` getting extension properties of instance...${elementData.aecElementId}`)
  const instanceExtensionElements =
    await getExtensionPropertiesOfElements(access_token, elementData.aecElementId)
  //find properties with this extension group id
  const instanceExtension = instanceExtensionElements.find(i => i.elementGroup.id == payload.extensionGroupId)
  elementData.instanceExtensionProperties =
    instanceExtension ? instanceExtension.properties.results : []


  console.log(' returning version history...')
  const versionHistory = await getVersionHistory(access_token,
    elementData.aecDMDesignId,
    elementData.extensionGroupId)
  versionHistory ?
    elementData.versionHistory = versionHistory :
    elementData.versionHistory = []

  elementDataDict[elementKey] = elementData
  console.log('----Get Element Extensible Properties END----')

  return elementData
};

service.updateExtensibleProperties = async (access_token, payload) => {


  console.log('----Update Element Extensible Properties BEGING----')


  const elementKey = elementKeyinDict(payload.extensionGroupId, payload.externalId)
  var elementData = elementDataDict.hasOwnProperty(elementKey)
    ? elementDataDict[elementKey]
    : await getElementAndTypeIds(access_token, await getHubProjectDesignIds(access_token, payload));

  console.log(` updating extension properties...`)

  const updateResponse =
    await updateExtensionPropertiesOfElements(access_token,
      payload.isType ? elementData.aecTypeElementId : elementData.aecElementId,
      elementData.extensionGroupId,
      payload.properties)

  console.log('----Update Element Extensible Properties END----')
  //get newest data of the element again, including version history
  elementData = await service.getExtensibleProperties(access_token, payload)
  elementDataDict[elementKey] = elementData
  return elementData

};

service.addExtensibleProperties = async (access_token, payload) => {


  console.log('----Add Element Extensible Properties BEGING----')

  const elementKey = elementKeyinDict(payload.extensionGroupId, payload.externalId)
  var elementData = elementDataDict.hasOwnProperty(elementKey)
    ? elementDataDict[elementKey]
    : await getElementAndTypeIds(access_token, await getHubProjectDesignIds(access_token, payload));

  console.log(' adding type or instance properties...')

  const addResponse =
    await addExtensionPropertiesToElements(access_token,
      payload.isType ? elementData.aecTypeElementId : elementData.aecElementId,
      elementData.extensionGroupId,
      payload.properties)

  console.log('----Add Element Extensible Properties END----')

  //get newest data of the element again, including version history
  elementData = await service.getExtensibleProperties(access_token, payload)
  elementDataDict[elementKey] = elementData
  return elementData

};

service.removeExtensibleProperties = async (access_token, payload) => {


  console.log('----Add Element Extensible Properties BEGING----')


  const elementKey = elementKeyinDict(payload.extensionGroupId, payload.externalId)
  var elementData = elementDataDict.hasOwnProperty(elementKey)
    ? elementDataDict[elementKey]
    : await getElementAndTypeIds(access_token, await getHubProjectDesignIds(access_token, payload));

  console.log(' remove type or instance properties...')

  const removeResponse =
    await removeExtensionPropertiesToElements(access_token,
      payload.isType ? elementData.aecTypeElementId : elementData.aecElementId,
      elementData.extensionGroupId,
      payload.propertyDefinitionIds)

  console.log('----Add Element Extensible Properties END----')

  //get newest data of the element again, including version history
  elementData = await service.getExtensibleProperties(access_token, payload)
  elementDataDict[elementKey] = elementData
  return elementData
};

service.getVersionDiff = async (access_token, payload) => {

  console.log('----Get Version Diff BEGING----')

  const paramId = payload.paramId
  const versionNumberToCompare = payload.versionNumberToCompare

  //this sample assumes there is not new version with this extenstion group while checking the version diff
  //in reality, you may need to sync with the most latest version number of the extension group
  const elementKey = elementKeyinDict(payload.extensionGroupId, payload.externalId)
  var elementData = elementDataDict.hasOwnProperty(elementKey)
    ? elementDataDict[elementKey]
    : await getElementAndTypeIds(access_token, await getHubProjectDesignIds(access_token, payload));

  const merged = [
    ...(elementData.typeExtensionProperties || []),
    ...(elementData.instanceExtensionProperties || [])
  ];

  const currentParamValue = merged.find(i => i.definition.id == paramId)?.value;
  if (elementData.versionHistory.length == 1 || elementData.versionHistory.length == versionNumberToCompare) {
    //no version diff if there is only one version or the property does not exist
    return {
       compareValue: currentParamValue,
      currentElement: elementData
    }
  }
  console.log('  getting version diff...')

  const versionDiff = await diffElementGroupByVersionWithLatest(access_token,
    elementData.extensionGroupId,
    versionNumberToCompare)

  const matched = versionDiff
    .flatMap(diff =>
      diff.differences.results.map(item => ({
        type: diff.type,
        item
      }))
    )
    .find(({ item }) => {
      const id = item.oldItem?.definition?.id ?? item.newItem?.definition?.id;
      return id === paramId;
    });

  // Now you can access:
  const modifiedProperty = matched?.item;
  const changeType = matched?.type;

const compareValue =  changeType === 'MODIFICATION' ? 
   modifiedProperty.oldItem.value:
   (changeType === 'REMOVAL'? `<REMOVAL> ${modifiedProperty.oldItem.value}`:
    (changeType === 'ADDITION' ? "<ADDITION>" : null)
   ) 

  return {
     compareValue: compareValue,
    currentElement: elementData
  }

}

service.getPropertyDefsCollections = async (access_token, hubId) => {

  console.log('getting property definitions of collection ...')
  console.log('getting hubs...')
  const hubs = await getHubs(access_token)
  if (!hubs) return null
  const aecDMHubId = hubs.find(i => i.alternativeIdentifiers.dataManagementAPIHubId == hubId).id

  const headers = {
    Authorization: 'Bearer ' + access_token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
            query FindPDC($hubId :ID!){
  propertyDefinitionCollectionsByHub(hubId: $hubId ){
    results{
      id
      name
      description 
      definitions{
        results{
          name
          specification
          units{
            id
            name
          }
          id
          description
        }
      }
    }
  }
}
                `   ,
    variables: {
      hubId: aecDMHubId
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))
  return response?.data?.propertyDefinitionCollectionsByHub?.results || []

}

service.getExtensionGroups = async (access_token, payload) => {

  console.log('-----get extension groups BEGIN----')

  payload = await getHubProjectDesignIds(access_token, payload)

  const headers = {
    Authorization: 'Bearer ' + access_token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
           query listEG ($elementGroupIds: [ID!]!, $pagination: PaginationInput) {
    associatedElementGroupsByGroup(elementGroupIds: $elementGroupIds, pagination: $pagination) {
        results {
            name
            createdBy{
                userName
                firstName
                lastName
            }
            createdOn
            id
            components {  
                results { 
                    ... on ExtensionComponent {
                        elementGroup {
                            id
                        }
                    }
                }
            }
          version{
            versionNumber
            
          }
          
          versionHistory{
            id
            versions{
              results{
                versionNumber
              }
            }
          }
        }
    }
}
                `   ,
    variables: {
      elementGroupIds: [payload.aecDMDesignId]
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))
  console.log('-----getting extension groups END----')
  return response?.data?.associatedElementGroupsByGroup?.results || [];
}

service.createExtensionGroup = async (access_token, payload) => {

  console.log('-----creating extension groups BEGIN----')
  payload = await getHubProjectDesignIds(access_token, payload)

  const headers = {
    Authorization: 'Bearer ' + access_token,
    'Content-Type': 'application/json',
  }
  const body = {
    query: `  
          mutation CreateExtensionElementGroup($elementGroupId: ID!,$name:String) {
    createExtensionElementGroup(elementGroupId: $elementGroupId,name:$name) {
        id
        name
        createdOn
        createdBy{
            userName
            firstName
            lastName
        }
        version{
            versionNumber
        }
    }
}
                `   ,
    variables: {
      elementGroupId: payload.aecDMDesignId,
      name: payload.groupName
    }
  }
  const response = await post(endpoint, headers, JSON.stringify(body))

  if (response) {
    console.log('-----creating extension groups END----')
    return response.data.createExtensionElementGroup
  } else {
    console.log('-----creating extension groups FAILED----')
    return null
  }
}
service.getElementDataFromDict = async (payload) => {

  const elementKey = elementKeyinDict(payload.extensionGroupId, payload.externalId)
  return elementDataDict[elementKey]
}

//#endregion


