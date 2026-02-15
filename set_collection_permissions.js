const PocketBase = require('pocketbase/cjs');
const pb = new PocketBase('https://cyborg.mbrandt.dev');

async function setPermissions() {
    await pb.collection('_superusers').authWithPassword('magnusbrandt85@gmail.com', 'Sv1ollon1!');

    const collectionsToUpdate = ['versions', 'system_commands', 'nodes', 'agent_runs', 'commands', 'tools']; // Added tools collection
    
    for (const colName of collectionsToUpdate) {
        try {
            const collection = await pb.collections.getOne(colName);
            let updated = false;

            // Grant read access to authenticated users
            if (collection.listRule !== "@request.auth.id != ''") {
                collection.listRule = "@request.auth.id != ''";
                updated = true;
            }
            if (collection.viewRule !== "@request.auth.id != ''") {
                collection.viewRule = "@request.auth.id != ''";
                updated = true;
            }
            // Grant update access to authenticated users for agent_runs and commands
            if ((colName === 'agent_runs' || colName === 'commands' || colName === 'tools') && collection.updateRule !== "@request.auth.id != ''") {
                collection.updateRule = "@request.auth.id != ''";
                updated = true;
            }
            // Ensure no create/delete rules are too permissive unless intended (they default to no access)
            // For 'tools', allow authenticated users to create if that's the intent.
            if (colName === 'tools' && collection.createRule !== "@request.auth.id != ''") {
                 collection.createRule = "@request.auth.id != ''";
                 updated = true;
            }


            if (updated) {
                await pb.collections.update(collection.id, collection);
                console.log(`Updated permissions for ${colName} to require authentication.`);
            } else {
                console.log(`Permissions for ${colName} already set or no changes needed.`);
            }
        } catch (e) {
            console.warn(`Collection ${colName} not found or error: ${e.message}`);
        }
    }
    console.log("Collection permissions update complete.");
}

setPermissions();
