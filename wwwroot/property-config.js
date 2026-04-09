
const typeInitialValues = {
    Text: "",
    Integer: 0,
    Float: 0.0,
    Boolean: false,
    Array: [],
    Object: {},
    Date: new Date(0),
    Length: 0.0,
    Area: 0.0,
    Volume: 0.0,
    Angle: 0.0,
    Cost: 0.0,
    Currency: 0.0,
    Distance: 0.0,
    Number: 0,
    Temperature: 0.0,
    Pressure: 0.0,
    "Relative Humidity": 0.0,
    Percentage: 0.0,
    Time: "00:00:00",
    "Yes/NO": false,
    URI: "",
    URL: "",
    Null: null,
    Undefined: undefined
};

async function getPropertyDefsCollections(hubId) {

    $('#propertyDefsProgress').show();
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ payload: { hubId: hubId } }),
            url: `/api/aecdm/getPropertyDefsCollections`,
            success: function (res) {
                $('#propertyDefsProgress').hide();
                resolve(res)
            },
            error: function (jqXHR, textStatus, errorThrown) {
                console.error('AJAX Error:', textStatus, errorThrown);
                $('#propertyDefsProgress').hide();
                reject(textStatus);
            }
        });
    })
}

async function getExtensionGroups(hubId, projectId, itemId) {

    $('#groupsProgress').show();
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ payload: { hubId: hubId, projectId: projectId, itemId: itemId } }),
            url: `/api/aecdm/getExtensionGroups`,
            success: function (res) {
                $('#groupsProgress').hide();
                resolve(res)
            },
            error: function (jqXHR, textStatus, errorThrown) {
                console.error('AJAX Error:', textStatus, errorThrown);
                $('#groupsProgress').hide();
                reject(textStatus);
            }
        });
    })
}

async function createExtensionGroup(hubId, projectId, itemId, groupName) {

    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ payload: { hubId: hubId, projectId: projectId, itemId: itemId, groupName: groupName } }),
            url: `/api/aecdm/createExtensionGroup`,
            success: function (res) {
                resolve(res)
            },
            error: function (jqXHR, textStatus, errorThrown) {
                console.error('AJAX Error:', textStatus, errorThrown);
                reject(textStatus);
            }
        });
    })
}

async function addExtensibleProperties(payload) {

    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ payload: payload }),
            url: `/api/aecdm/addExtensibleProperties`,
            success: function (res) {
                resolve(res)
            },
            error: function (jqXHR, textStatus, errorThrown) {
                console.error('AJAX Error:', textStatus, errorThrown);
                reject(textStatus);
            }
        });
    })
}

async function removeExtensibleProperties(payload) {

    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ payload: payload }),
            url: `/api/aecdm/removeExtensibleProperties`,
            success: function (res) {
                resolve(res)
            },
            error: function (jqXHR, textStatus, errorThrown) {
                console.error('AJAX Error:', textStatus, errorThrown);
                reject(textStatus);
            }
        });
    })
}




export function initPropertyCollectionTree() {


    const tree = new InspireTree({
        selection: { mode: 'checkbox' },
        checkbox: { autoCheckChildren: false },
        data: function (node) {

            const hubId = window.hubId;
            return getPropertyDefsCollections(hubId).then(res => {

                return res
                    .filter(item => item.definitions && item.definitions.results)
                    .map(item => ({
                        id: item.id,
                        text: item.name,
                        children: item.definitions.results.map(
                            (def) => ({
                                id: def.id,
                                text: def.name,
                                itree: { icon: 'icon-project' },
                                children: [
                                    {
                                        id: 'specification',
                                        text: `${def.specification}`,
                                        icon: { icon: 'icon-item' }
                                    },
                                    {
                                        id: 'unit',
                                        text: `${def.units ? def.units.name : '<no unit>'}`,
                                        icon: { icon: 'icon-item' }
                                    }
                                ]
                            })
                        ),
                        itree: { icon: 'icon-hub', state: { selectable: false } }
                    }));

            });
        }
    });
    window.propertyDefsTree = tree;
    return new InspireTreeDOM(tree, {
        target: "#config-propertyDefTree", showCheckboxes: true
    });
}

export async function initExtensionGroupsTable() {

    document.getElementById('config-extGroup').innerHTML = '';

    const groups = await getExtensionGroups(window.hubId,
        window.projectId,
        window.itemId);

    var columns = [
        { field: 'name', title: 'Name', width: 120, hozAlign: "center" },
        { field: 'created_by', title: 'Created By', width: 120, hozAlign: "center" },
        { field: 'created_on', title: 'Created On', width: 200, hozAlign: "center" },
        { field: 'version', title: 'Version', width: 120, hozAlign: "center" }, 
        { field: 'group_id', title: 'Group Id', width: 200, hozAlign: "center" }
    ];
    var rows = [];
    groups.map(g => {
        rows.push({
            //index: rows.length+1,
            name: g.name,
            group_id: g.id,
            created_by: g.createdBy.firstName + ' ' + g.createdBy.lastName,
            created_on: g.createdOn,
            version: g.version ? g.version.versionNumber : 'none'
        })
    })

    var table = new Tabulator("#config-extGroup", {
        data: rows,
        layout: "fitColumns",
        responsiveLayout: false,   // removes the empty collapse column
        selectable: 1,             // allow only one row selected at a time
        columns: columns,
        rowClick: function (e, row) {  // toggle select on click (reliable fallback)
            row.toggleSelect();
        },
        footerElement: `<div style="display: flex; justify-content: center; align-items: center; height: 100%; padding: 10px;">
                         <button id="addRowBtn"><i class="fas fa-plus"></i>Add Extension Group</button>
                          </div>`
    });

    window.extGroupTable = table;

    table.on("rowSelected", function (row) {
        console.log("Selected:", row.getData());
    });
}

export async function attachProperties(e) {

    //get selected object in the viewer
    if (!window.apsViewer || window.apsViewer.getSelection().length == 0) {
        alert('Please select one object in the viewer first!')
        return;
    }
    const dbId = window.apsViewer.getSelection()[0];
    const objectExternalId = await window.apsViewer.getExtension('CustomPropertiesExtension').panel.getExternalIdFromObjectId(dbId)

    //get selected property definitions from the left tree (property collection tree 
    const selectedDefs = window.propertyDefsTree.selected().filter(i => i.id.includes('parameters'))
    if (selectedDefs.length == 0) {
        alert('Please select at least one property definition from the left tree!')
        return;
    }

    //build properties list with definition id and initial value
    //the value must match the specification of the property definition

    const properties = selectedDefs.map(i => {
        const specification = i.children.find(c => c.id === 'specification').text;
        const value = typeInitialValues[specification]
        return {
            definitionId: i.id, value: value
        }
    })


    //get extension group id
    if (window.extGroupTable.getSelectedData().length == 0) {
        alert('Please select an Extension Group first from the table.')
        return
    }
    const extensionGroupId = window.extGroupTable.getSelectedData()[0].group_id;

    const button = e.target;
    const icon = button.querySelector('i');
    icon.classList.remove('fa-paperclip');
    icon.classList.add('fa-spinner', 'fa-spin');
    button.disabled = true; // Optional: prevent double clicks

    //start to attach properties
    try {
        const selectedRadio = document.querySelector('input[name="action"]:checked');
        const payload = {
            hubId: window.hubId,
            projectId: window.projectId,
            itemId: window.itemId,
            versionId: window.versionId,
            externalId: objectExternalId,
            extensionGroupId: extensionGroupId,
            properties: properties,
            isType: selectedRadio.value === 'By Type'
        }

        const result = await addExtensibleProperties(payload);
        await initExtensionGroupsTable()
        alert(`Was going to add ${result.toAddPropertyCount} new properties. 
               Successfully added ${result.realNewPropertyCount} new properties to the object!
               Some properties may already exist on the object and were skipped.`)

    } catch (ex) {
        alert('Failed to add properties. ' + ex)
    }

    icon.classList.remove('fa-spinner', 'fa-spin');
    icon.classList.add('fa-paperclip');
    button.disabled = false;
}

export async function detachProperties(e) {
    //get selected object in the viewer
    if (!window.apsViewer || window.apsViewer.getSelection().length == 0) {
        alert('Please select one object in the viewer first!')
        return;
    }
    const dbId = window.apsViewer.getSelection()[0];
    const objectExternalId = await window.apsViewer.getExtension('CustomPropertiesExtension').panel.getExternalIdFromObjectId(dbId)

    //get selected property definitions from the left tree (property collection tree 
    const selectedDefs = window.propertyDefsTree.selected().filter(i => i.id.includes('parameters'))
    if (selectedDefs.length == 0) {
        alert('Please select at least one property definition from the left tree!')
        return;
    }

    //build properties list with definition id and initial value
    //the value must match the specification of the property definition

    const propertyDefinitionIds = selectedDefs.map(i => i.id)
    //get extension group id
    if (window.extGroupTable.getSelectedData().length == 0) {
        alert('Please select an Extension Group first from the table.')
        return
    }
    const extensionGroupId = window.extGroupTable.getSelectedData()[0].group_id;

    const button = e.target;
    const icon = button.querySelector('i');
    icon.classList.remove('fa-unlink');
    icon.classList.add('fa-spinner', 'fa-spin');
    button.disabled = true; // Optional: prevent double clicks

    //start to detach properties
    try {
        const selectedRadio = document.querySelector('input[name="action"]:checked');
        const payload = {
            hubId: window.hubId,
            projectId: window.projectId,
            itemId: window.itemId,
            versionId: window.versionId,
            externalId: objectExternalId,
            extensionGroupId: extensionGroupId,
            propertyDefinitionIds: propertyDefinitionIds,
            isType: selectedRadio.value === 'By Type'
        }

        const result = await removeExtensibleProperties(payload);
        await initExtensionGroupsTable()
        alert(`Was going to remove ${result.toRemovePropertyCount}  properties. 
               Successfully remove ${result.realRemovePropertyCount}  properties to the object!
               Some properties may not exist on the object and were skipped.`)
    } catch (ex) {
        alert('Failed to add properties. ' + ex)
    }
    icon.classList.remove('fa-spinner', 'fa-spin');
    icon.classList.add('fa-paperclip');
    button.disabled = false;
}


document.addEventListener("click", async (e) => {
    if (e.target.id === "addRowBtn") {
        let newId = window.extGroupTable.getDataCount() + 1;

        const groupName = prompt("Enter the name for the new Extension Group:");

        if (!groupName || groupName.trim() === '') {
            alert('Extension Group name cannot be empty!');
            return;
        }

        const button = e.target;
        const icon = button.querySelector('i');
        icon.classList.remove('fa-plus');
        icon.classList.add('fa-spinner', 'fa-spin');
        button.disabled = true;

        try {
            const newGroup = await createExtensionGroup(window.hubId, window.projectId, window.itemId, groupName.trim());

            if (newGroup)
                window.extGroupTable.addRow({
                    //index: newId,
                    name: newGroup.name,
                    group_id: newGroup.id,
                    created_by: newGroup.createdBy.firstName + ' ' + newGroup.createdBy.lastName,
                    created_on: newGroup.createdOn,
                    version: newGroup.version ? newGroup.version.versionNumber : 'none'
                });
        }
        catch (e) {
            alert('Failed to create extension group. ' + e)
        }
        icon.classList.remove('fa-spinner', 'fa-spin');
        icon.classList.add('fa-plus');
        button.disabled = false;
    }
})