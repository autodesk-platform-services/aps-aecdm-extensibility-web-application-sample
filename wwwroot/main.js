import { initViewer, loadModel } from './viewer.js';
import { initTree } from './sidebar.js';
import {
    initPropertyCollectionTree,
    initExtensionGroupsTable,
    attachProperties,
    detachProperties
} from './property-config.js';

const login = document.getElementById('login');
const viewerDiv = document.getElementById('preview');
const attachBtn = document.getElementById('attach-props');
const detachBtn = document.getElementById('detach-props'); 

try {
    //fetching user profile to check if logged in
    const resp = await fetch('/api/auth/profile');
    if (resp.ok) {
        const user = await resp.json();
        login.innerText = `Logout (${user.name})`;

        login.onclick = () => {
            // Log the user out (see https://forge.autodesk.com/blog/log-out-forge)
            const iframe = document.createElement('iframe');
            iframe.style.visibility = 'hidden';
            iframe.src = 'https://accounts.autodesk.com/Authentication/LogOut';
            document.body.appendChild(iframe);
            iframe.onload = () => {
                window.location.replace('/api/auth/logout');
                document.body.removeChild(iframe);
            };
        }
 
        //initialize viewer
        const viewer = await initViewer(viewerDiv);
        //initialize sidebar tree (hub/project/version)
        initTree('#tree', (hubId, projectId, itemId,versionId) => {
            //when a model version is selected in the sidebar tree
            //store hub id, project id, item id and version id globally

            window.hubId = hubId;
            window.projectId = projectId;
            window.itemId = itemId; //file urn
            window.versionId = versionId; //version urn
            
            //load model in viewer
            loadModel(viewer, window.btoa(versionId).replace(/=/g, ''));  
             //initialize collection tree of property definitions
            initPropertyCollectionTree('#config-propertyDefTree'); 
            //initialize extension groups table of the selected model version
            initExtensionGroupsTable('#config-extGroup', () => { })
         });

        //attach custom properties button
        attachBtn.onclick = async (e) => { await attachProperties(e);};
        //detach custom properties button
        detachBtn.onclick = async (e) => { await detachProperties(e);};

    } else {
        login.innerText = 'Login';
        login.onclick = () => window.location.replace('/api/auth/login');
    }
    login.style.visibility = 'visible';
} catch (err) {
    alert('Could not initialize the application. See console for more details.');
    console.error(err);
}
