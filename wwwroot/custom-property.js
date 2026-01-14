import {
    initExtensionGroupsTable
} from './property-config.js';

class CustomPropertyPanel extends Autodesk.Viewing.Extensions.ViewerPropertyPanel {
    constructor(viewer, options) {
        super(viewer, options);

        const handleHistoryClick = async (button, versionNumberToCompare) => {
            console.log("History button clicked!");

           
            const paramId = window.paramId;

            const originalClass = button.className;
            button.className = 'fa fa-spinner fa-spin';

            try {
                const res = await this.getVersionDiff({
                    extensionGroupId: window.extGroupTable.getSelectedData()[0].group_id,
                    externalId: window.externalId,
                    paramId: paramId,
                    versionNumberToCompare: versionNumberToCompare
                });

                const { currentElement, compareValue } = res;
                const versionHistory = currentElement.versionHistory;

                const versionEntry = versionHistory.find(i => i.versionNumber === versionNumberToCompare);
                const createdBy = versionEntry?.createdBy?.firstName ?? 'Unknown';
                const createdOn = versionEntry?.createdOn ?? 'Unknown';

                document.getElementById('history-version').textContent = versionNumberToCompare;
                document.getElementById('history-updated-by').textContent = createdBy;
                document.getElementById('history-date').textContent = createdOn;
                document.getElementById('history-value').textContent = compareValue;

                window.navVersionNumber = versionNumberToCompare;

            } catch (error) {
                console.error('Error fetching version diff:', error);
            } finally {
                button.className = originalClass;
            }
        };

        // Attach event listeners
        document.getElementById('history-prev').addEventListener('click', e => {
            e.preventDefault();
            const versionNumberToCompare = Number(window.navVersionNumber) - 1;
            if(versionNumberToCompare == 0){
                console.log("No more history available.");
                return;
            }
            handleHistoryClick(e.currentTarget,versionNumberToCompare);
        });

        document.getElementById('history-next').addEventListener('click', e => {
            e.preventDefault();
            const versionNumberToCompare = Number(window.navVersionNumber) + 1;
            if(versionNumberToCompare > Number( window.maxVersionNumber)){
                console.log("No more history available.");
                return;
            }
            handleHistoryClick(e.currentTarget, versionNumberToCompare);
        });

    }

    async getExtensibleProperties(payload) {
        return new Promise((resolve, reject) => {
            $.ajax({
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ payload: payload }),
                url: `/api/aecdm/getExtensibleProperties`,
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


    async getElementDataFromDict(payload) {
        return new Promise((resolve, reject) => {
            $.ajax({
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ payload: payload }),
                url: `/api/aecdm/getElementDataFromDict`,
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

    async updateExtensibleProperties(payload) {
        return new Promise((resolve, reject) => {
            $.ajax({
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ payload: payload }),
                url: `/api/aecdm/updateExtensibleProperties`,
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


    async getVersionDiff(payload) {
        return new Promise((resolve, reject) => {
            $.ajax({
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ payload: payload }),
                url: `/api/aecdm/getVersionDiff`,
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

    getExternalIdFromObjectId = async function (dbId) {
        return new Promise((resolve, reject) => {
            this.viewer.getProperties(dbId, properties =>
                resolve(properties.externalId)
            )
        })
    }

    addProperty(parent, name, id, specification, value, unit, isType) {

        var leaf = document.createElement('leaf');
        leaf.classList.add("expanded");
        leaf.classList.add("property")
        leaf.id = isType ? leaf.classList.add("type-property-group") : leaf.classList.add("instance-property-group")
        parent.appendChild(leaf);
        var lmvheader = document.createElement('lmvheader');
        leaf.appendChild(lmvheader)
        var icon = document.createElement('icon');
        lmvheader.appendChild(icon)

        var pName = document.createElement('div');
        pName.classList.add("property-name");
        pName.classList.add("aggregate-name")

        pName.innerHTML = unit == '' ? name : `${name} (${unit})`

        lmvheader.appendChild(pName)

        pName.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
        }, false);

        var separator = document.createElement('div');
        separator.classList.add("separator");
        lmvheader.appendChild(separator)

        separator.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
        }, false);

        //value
        var pValueContent = document.createElement("INPUT");
        pValueContent.setAttribute("type", "text");
        pValueContent.value = value
        pValueContent.style.padding = '5px;';
        pValueContent.id = isType ? 'typevalue|' + id : 'instancevalue|' + id;
        lmvheader.appendChild(pValueContent)
        pValueContent.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
        }, false);

        // create the history button
        const historyButton = document.createElement('button');
        historyButton.id = 'history-button|' + id;
        historyButton.className = 'history-btn';
        historyButton.style.padding = '10px;';
        historyButton.innerHTML = '<i class="fa fa-history"></i> History';
        lmvheader.appendChild(historyButton)
        historyButton.addEventListener('click', async (e) => {

            const historyPanel = document.getElementById('history-panel');
            if (historyPanel.style.display === 'none') {
                e.stopPropagation();
                historyPanel.style.display = 'block';
            }
            else {
                historyPanel.style.display = 'none';
                e.stopPropagation();
                e.preventDefault();
                return
            }

            // Get the button's position and dimensions
            const buttonRect = e.currentTarget.getBoundingClientRect();
            // Position the panel below the button (adjust as needed)
            historyPanel.style.display = 'block';
            historyPanel.style.position = 'absolute';
            historyPanel.style.top = `${buttonRect.bottom + window.scrollY}px`; // Account for scroll
            historyPanel.style.left = `${buttonRect.left + window.scrollX}px`;  // Align with button's left edge
            const panelWidth = 300; // Match your CSS width
            const viewportWidth = window.innerWidth;
            if (buttonRect.left + panelWidth > viewportWidth) {
                // If panel goes off-screen, align it to the right
                historyPanel.style.left = 'auto';
                historyPanel.style.right = '0';
            }
            //get current element data from dictionary  
            const currentElement =
                await this.getElementDataFromDict({
                    extensionGroupId: window.extGroupTable.getSelectedData()[0].group_id,
                    externalId: window.externalId
                })

            document.getElementById('history-version').textContent =
                currentElement.versionHistory[0].versionNumber + '(latest)';
            document.getElementById('history-updated-by').textContent =
                currentElement.versionHistory[0].createdBy.firstName;
            document.getElementById('history-date').textContent =
                currentElement.versionHistory[0].createdOn;
            //get current value of this property
            const paramId = e.target.id.split('|')[1];
            const mergedArray = [...currentElement.typeExtensionProperties, ...currentElement.instanceExtensionProperties];
            const value = mergedArray.find(item => item.definition.id === paramId).value;
            document.getElementById('history-value').textContent = value;
            document.getElementById('history-latest').textContent = value;


            //store current versionNumber and paramId 
            window.navVersionNumber = currentElement.versionHistory[0].versionNumber
            window.maxVersionNumber = currentElement.versionHistory[0].versionNumber
            window.paramId = paramId;

            e.preventDefault();
        }, false)

    }

    async addIconButtons(parent, isType) {
        const lmvHeader = parent.querySelector('lmvheader');

        const commit = document.createElement('span');
        commit.className = 'fa fa-cloud-upload';
        lmvHeader.append(commit);
        isType ? commit.id = 'type-commit' : commit.id = 'instance-commit'

        const refresh = document.createElement('span');
        refresh.className = 'fa fa-refresh';
        lmvHeader.append(refresh);
        isType ? refresh.id = 'type-refresh' : refresh.id = 'instance-refresh'
        commit.style.marginRight = '20px';
        commit.style.marginLeft = '20px';


        // Add click event delegation
        lmvHeader.addEventListener('click', async (event) => {
            // Check if the clicked element is one of your Font Awesome icons
            if (event.target.classList.contains('fa')) {
                const iconId = event.target.id;

                //ensure one extension group id is selected in the table
                if (window.extGroupTable.getSelectedData().length == 0) {
                    alert('Please select an Extension Group first from the table.')
                    return
                }

                // Handle click based on the icon
                if (event.target.classList.contains('fa-cloud-upload')) {
                    console.log('Upload icon clicked!');

                    event.stopPropagation(); // Prevents bubbling up the DOM
                    event.preventDefault();  // Optional: Prevents default behavior (e.g., link navigation)

                    event.target.classList.remove('fa-cloud-upload')
                    event.target.classList.add('fa-spin')
                    event.target.classList.add('fa-spinner')


                    const inputs = iconId == 'type-commit' ?
                        document.querySelectorAll('input[id^="typevalue|"]') :
                        document.querySelectorAll('input[id^="instancevalue|"]')

                    const defIds = Array.from(inputs).map(input => input.id.split('|')[1])
                    const values = Array.from(inputs).map(input => input.value)

                    const properties = []
                    for (var i = 0; i < defIds.length; i++) {
                        properties.push({
                            definitionId: defIds[i],
                            value: values[i]
                        })
                    }

                    // when this button is available, the properties of element in viewer has been fetched, 
                    //  hubId, projectId, itemId are not necessary any more

                    const params = {
                        extensionGroupId: window.extGroupTable.getSelectedData()[0].group_id,
                        externalId: window.externalId,
                        isType: iconId == 'type-commit',
                        properties: properties
                    }
                    try {
                        const res = await this.updateExtensibleProperties(params)
                        //store versionHistory 
                        $('#versionHistory').text(JSON.stringify(res.versionHistory));
                    } catch (err) {

                    }

                    event.target.classList.add('fa-cloud-upload')
                    event.target.classList.remove('fa-spin')
                    event.target.classList.remove('fa-spinner')

                    await initExtensionGroupsTable()
                }//end of fa-upload
                else if (event.target.classList.contains('fa-refresh')) {
                    console.log('Refresh icon clicked!');
                    event.stopPropagation(); // Prevents bubbling up the DOM
                    event.preventDefault();  // Optional: Prevents default behavior (e.g., link navigation)

                    event.target.classList.remove('fa-cloud-upload')
                    event.target.classList.add('fa-spin')
                    event.target.classList.add('fa-spinner')


                    try { 

                        // when this button is available, the properties of element in viewer has been fetched, 
                        //  hubId, projectId, itemId are not necessary any more

                        const aec_extension_properties =
                            await this.getExtensibleProperties({
                                extensionGroupId: window.extGroupTable.getSelectedData()[0].group_id,
                                externalId: window.externalId
                            })
                        //clear all selected nodes in tree of property definitions
                        window.propertyDefsTree.selected().forEach(node => { node.deselect(); });

                        if (iconId == 'type-refresh') {
                            var type_properties_group = document.getElementsByClassName('type-property-group')
                            if(type_properties_group )
                                 $('.type-property-group').remove(); //reset all existing type properties
                            var typeparent =  event.target.parentElement.parentElement
                            aec_extension_properties.typeExtensionProperties.forEach(p => {
                                this.addProperty(typeparent, p.name, p.definition.id, p.definition.specification, p.value, p.definition.units ? p.definition.units.name : '', true)
                                //select the node in tree of property definitions
                                window.propertyDefsTree.node(p.definition.id).select()
                            })

                        } else {
                            var instance_properties_group = document.getElementsByClassName('instance-property-group')
                            if(instance_properties_group)
                                $('.instance-property-group').remove(); //reset all existing instance properties
                            var instanceparent =  event.target.parentElement.parentElement 
                            //add property of instance
                            aec_extension_properties.instanceExtensionProperties.forEach(p => {
                                this.addProperty(instanceparent, p.name, p.definition.id, p.definition.specification, p.value, p.definition.units ? p.definition.units.name : '', false)
                                //select the node in tree of property definitions
                                window.propertyDefsTree.node(p.definition.id).select()
                            })
                        }


                    } catch (err) {

                    }
                    event.target.classList.add('fa-refresh')
                    event.target.classList.remove('fa-spin')
                    event.target.classList.remove('fa-spinner')
                }//end of fa-refresh
            }
        });

        return { commit: commit, refresh: refresh, history: history }

    }

    async setAggregatedProperties(propertySet) {
        Autodesk.Viewing.Extensions.ViewerPropertyPanel.prototype.setAggregatedProperties.call(this, propertySet);

        document.getElementById("ViewerPropertyPanel").style.width = "550px";

        //ensure one extension group id is selected in the table
        if (window.extGroupTable.getSelectedData().length == 0) {
            alert('Please select an Extension Group first from the table.')
            return
        }

        const dbids = propertySet.getDbIds();
        if (dbids.length > 1) {
            alert('Multiple objects are selected. Only one object in the viewer is supported in this release!')
            return
        }

        //in this sample, we only support one object selected in the viewer  
        //get externalId
        const externalId = await this.getExternalIdFromObjectId(dbids[0])
        window.externalId = externalId;

        //add  parent nodes for  type properties
        var typeparent = this.tree.createElement_({
            name: 'Cloud Custom Properties (Type)',
            type: 'category'
        }, this.tree.myRootContainer, null);

        var typeButtons = await this.addIconButtons(typeparent, true)
        //add  parent nodes for  instance properties
        var instanceaecparent = this.tree.createElement_({
            name: 'Cloud Custom Properties (Instance)',
            type: 'category'
        }, this.tree.myRootContainer, null);
        var instanceButtons = await this.addIconButtons(instanceaecparent, false)

        //start the job to get extensible properties 
        typeButtons.refresh.classList.remove('fa-cloud-upload')
        typeButtons.refresh.classList.add('fa-spin')
        typeButtons.refresh.classList.add('fa-spinner')
        instanceButtons.refresh.classList.remove('fa-cloud-upload')
        instanceButtons.refresh.classList.add('fa-spin')
        instanceButtons.refresh.classList.add('fa-spinner')

        try {
            const aec_extension_properties =
                await this.getExtensibleProperties({
                    hubId: window.hubId,
                    projectId: window.projectId,
                    itemId: window.itemId,
                    versionId: window.versionId,
                    extensionGroupId: window.extGroupTable.getSelectedData()[0].group_id,
                    externalId: window.externalId
                })

            //clear all selected nodes in tree of property definitions
            window.propertyDefsTree.selected().forEach(node => { node.deselect(); });
            //add property of type
            aec_extension_properties.typeExtensionProperties.forEach(p => {
                this.addProperty(typeparent, p.name, p.definition.id, p.definition.specification, p.value, p.definition.units ? p.definition.units.name : '', true)
                //select the node in tree of property definitions
                window.propertyDefsTree.node(p.definition.id).select()
            })
            //add property of instance
            aec_extension_properties.instanceExtensionProperties.forEach(p => {
                this.addProperty(instanceaecparent, p.name, p.definition.id, p.definition.specification, p.value, p.definition.units ? p.definition.units.name : '', false)
                //select the node in tree of property definitions
                window.propertyDefsTree.node(p.definition.id).select()
            })
        }
        catch (error) {

        }

        //end job to get extensible properties 
        typeButtons.refresh.classList.add('fa-refresh')
        typeButtons.refresh.classList.remove('fa-spin')
        typeButtons.refresh.classList.remove('fa-spinner')
        instanceButtons.refresh.classList.add('fa-refresh')
        instanceButtons.refresh.classList.remove('fa-spin')
        instanceButtons.refresh.classList.remove('fa-spinner')
    }
};

// *******************************************
// Custom Properties Extension
// *******************************************
class CustomPropertiesExtension extends Autodesk.Viewing.Extension {
    constructor(viewer, options) {
        super(viewer, options);

        this.panel = new CustomPropertyPanel(viewer, options);
    }

    async load() {
        var ext = await this.viewer.getExtension('Autodesk.PropertiesManager');
        ext.setPanel(this.panel);

        return true;
    }

    async unload() {
        var ext = await this.viewer.getExtension('Autodesk.PropertiesManager');
        ext.setDefaultPanel();

        return true;
    }
}

Autodesk.Viewing.theExtensionManager.registerExtension('CustomPropertiesExtension', CustomPropertiesExtension);