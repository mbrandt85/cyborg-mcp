const PocketBase = require('pocketbase/cjs');
const pb = new PocketBase(process.env.PB_URL || 'https://cyborg.mbrandt.dev');

async function createErrorSession(errorMessage) {
    await pb.collection('_superusers').authWithPassword('magnusbrandt85@gmail.com', 'Sv1ollon1!');

    const missionSpec = `
## 🚨 CRITICAL SYSTEM FAILURE 🚨

A safe-update or rollback operation has failed. The system requires immediate manual intervention.

**Error Details:**
\`\`\`
${errorMessage}
\`\`\`

**Next Steps:**
1.  Manually SSH into the server.
2.  Check the update logs: \`/home/mbrandt/cyborg/system_scripts/update.log\`
3.  Check PocketBase logs: \`/home/mbrandt/cyborg/pb.log\`
4.  Restore system manually.
`;

    await pb.collection('sessions').create({
        title: `CRITICAL FAILURE: System Update Failed`,
        mission_spec: missionSpec,
        status: 'error'
    });
    console.log("Created critical failure session.");
}

const errorArg = process.argv[2] || "Unknown error during system operation.";
createErrorSession(errorArg);