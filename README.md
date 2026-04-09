# APS AECDM Extensibility Web Application Sample

![platforms](https://img.shields.io/badge/platform-windows%20%7C%20osx%20%7C%20linux-lightgray.svg)
[![node.js](https://img.shields.io/badge/Node.js-20.11-blue.svg)](https://nodejs.org)
[![npm](https://img.shields.io/badge/npm-10.2-blue.svg)](https://www.npmjs.com/)

[![AEC-Data-Model](https://img.shields.io/badge/AEC%20Data%20Model-V1-green.svg)](https://aps.autodesk.com/developer/overview/aec-data-model-api)

[![license](https://img.shields.io/:license-mit-green.svg)](https://opensource.org/licenses/MIT)
 


## Description

This sample demonstrates a few scenarios with AECDM Extensibility API:
 -  Create Extension Groups
 -  Attach properties to element instances or types
 -  View or update property values
 -  Check the history of property.  
 -  Detach properties from an instance or type. 
 -  Inspect extended properties that remain consistent across different versions of a design model.

This sample is implemented based on Node.js version of [APS Tutorial](https://get-started.aps.autodesk.com/tutorials/hubs-browser/), please refer to the tutorial for details about the framework.

  > [!WARNING]
    > The **versioned query** capability for Extension Groups is currently under maintenance.As a result, historical data and extension group details are temporarily inaccessible. The demo videos were recorded when this functionality was fully available.

![thumbnail](thumbnail.png)

## Prerequisites

- [APS credentials](https://get-started.aps.autodesk.com/#create-app-credentials) with call back url = `http://localhost:8080/api/auth/callback`
- [Provisioned access to Autodesk Construnction Cloud Account](https://get-started.aps.autodesk.com/#provision-access-in-other-products)
- [AEC Data Model API Basic](https://autodesk-platform-services.github.io/aps-aecdm-tutorial/)
- [AEC Data Model Extensibility API](https://aps.autodesk.com/blog/extending-aec-data-model-graphql-api-now-public-beta)
- [Node.js](https://nodejs.org) (Long Term Support version is recommended)
- Command-line terminal such as [PowerShell](https://learn.microsoft.com/en-us/powershell/scripting/overview)
or [bash](https://en.wikipedia.org/wiki/Bash_(Unix_shell)) (should already be available on your system)

> We recommend using [Visual Studio Code](https://code.visualstudio.com) which, among other benefits,
> provides an [integrated terminal](https://code.visualstudio.com/docs/terminal/basics) as well.

### Setup & Run

- Clone this repository: `git clone https://github.com/autodesk-platform-services/aps-aecdm-extensibility-web-application-sample`
- Go to the project folder: `cd aps-aecdm-extensibility-web-application-sample`
- Install Node.js dependencies: `npm install`
- Open the project folder in a code editor of your choice
- Create a _.env_ file in the project folder, and populate it with the snippet below,
replacing `<client-id>`, `<client-secret>` with your APS Client ID and Client Secret,
and `<secret-phrase>` with an arbitrary string:

```bash
APS_CLIENT_ID="<client-id>"
APS_CLIENT_SECRET="<client-secret>"
APS_CALLBACK_URL="http://localhost:8080/api/auth/callback" # URL your users will be redirected to after logging in with their Autodesk account. you can also change, but ensure your APS app has added such callback.
SERVER_SESSION_SECRET="<secret-phrase>" # phrase used to encrypt/decrypt server session cookies
```

> For applications deployed to a custom domain, the callback URL will be `http://<your-domain>/api/auth/callback`
> or `https://<your-domain>/api/auth/callback`. Do not forget to update the callback URL for your application
> in https://aps.autodesk.com/myapps as well.

- Run the application, either from your code editor, or by running `npm start` in terminal
- Open http://localhost:8080

> When using [Visual Studio Code](https://code.visualstudio.com), you can run & debug
> the application by pressing `F5`.

## Main Functionalities

### Create Extension Group and Attach Properties to Instance or Type 
1. Load one document in APS Viewer
2. Create a new extension. Select it in the table of **Extension Groups**
3. Select some properties from **Properties Definitions** list. 
4. Select one element inside APS Viewer.
5. Click __Attach Properties__ to element instance or type. These properties will be attached to this instance or type.
6. Open properties panel of viewer, it will present the extensibility (custom) properties. 

<div align="center">

[![https://youtu.be/3vKJdoiiQgI](http://img.youtube.com/vi/3vKJdoiiQgI/0.jpg)](https://youtu.be/3vKJdoiiQgI "Create Extension Group and Attach Properties to Instance or Type")

</div>

 One more demo on creating custom name for extension group. 

<div align="center">

[![https://youtu.be/WwmsAIRt5-I](http://img.youtube.com/vi/WwmsAIRt5-I/0.jpg)](https://youtu.be/WwmsAIRt5-I "Create Extension Group with Custom Name")

</div>


### Update Properties and Check Property History
1. Load one document in APS Viewer
2. Select one extension group in the table of **Extension Groups**
3. Select one element inside APS Viewer.
4. Open properties panel of viewer, it will present the extensibility (custom) properties. 
5. Input or change values of the properties, click __Cloud__ icon, it will update the properties with the new values.
5. Click __History__ of one property, it will pop out the value of maximum version of this property
6. Click Pre or Next icon, it will show the values of previous version or next version. 

<div align="center">

[![https://youtu.be/ZalvAqCBIiY](http://img.youtube.com/vi/ZalvAqCBIiY/0.jpg)](https://youtu.be/ZalvAqCBIiY "Update Properties and Check Property History")

</div>

### Create One More Extension Group and Attach Other Properties

An extension group is a kind of properties manager for specific workflow. 
1. Load one document in APS Viewer
2. Create one more extension. Select it in the table of **Extension Groups**
3. Select one element inside APS Viewer.
4. Select some properties from **Properties Definitions** list. 
5. Click __Attach Properties__ to element instance or type. These properties will be attached to this instance or type.
6. Open properties panel of viewer, it will present the extensibility (custom) properties within this extension group
7. Select other extension group, click __Sync__ icon in property panel, it will present those properties that within the other extension group

<div align="center">

[![https://youtu.be/XowPSLgjJbk](http://img.youtube.com/vi/XowPSLgjJbk/0.jpg)](https://youtu.be/XowPSLgjJbk "Create One More Extension Group and Attach Other Properties")

</div>

### Detach Properties from Elements
1. Load one document in APS Viewer
2. Select one extension group in the table of **Extension Groups**
3. Select one element inside APS Viewer.
4. Open properties panel of viewer, it will present the extensibility (custom) properties. The corresponding property definitions will be checked in 
the **Properties Definitions** list. Check the items you want to detach.
5. Select Instance or Type, click **Detach Properties**, it will remove the properties from the instance or type, as long as it has attached such properties. 
6. Click __Sync__ icon in property panel, it will present those properties that are still with this element. The detached properties are gone.

<div align="center">

[![https://youtu.be/B6uEw_MHZ1w](http://img.youtube.com/vi/B6uEw_MHZ1w/0.jpg)](https://youtu.be/B6uEw_MHZ1w "Detach Properties from Elements")

</div> 
 

### Inspect Extensibility Properties in Different Model Versions
The extensibility properties apply to all versions of model versions, as long as they are attached/detached from one version. So no matter which model version, the extensibility properties (in one extension group) are consistent, unless this element is deleted/added.

1. Prepare some more model versions for the same model
2. Load any version of the model
3. Inspect the properties of the element by opening the property panel.
4. Switch different model versions, the extensibility properties (in one extension group) are consistent

<div align="center">

[![https://youtu.be/QJVfx0sCexE](http://img.youtube.com/vi/QJVfx0sCexE/0.jpg)](https://youtu.be/QJVfx0sCexE "Inspect Extensibility Properties in Different Model Versions")

</div> 
 

## License

This sample is licensed under the terms of the [MIT License](http://opensource.org/licenses/MIT).
Please see the [LICENSE](LICENSE) file for more details.


## Written by
Xiaodong Liang [@coldwood](https://twitter.com/coldwood), [Developer Advocate and Support](http://aps.autodesk.com)

