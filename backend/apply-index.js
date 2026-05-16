const { createConnection } = require('mysql2/promise');

async function run() {
    const conn = await createConnection('mysql://root:kira@localhost:3306/quickxkart');
    try {
        await conn.query('ALTER TABLE Product ADD FULLTEXT INDEX product_search_idx (name, description, brand, tags)');
        console.log("FULLTEXT index created.");
    } catch(e) {
        if(e.code === 'ER_DUP_KEYNAME' || e.message.includes('Duplicate key name')) {
            console.log("FULLTEXT index already exists.");
        } else {
            console.error("Error creating index:", e.message);
        }
    }
    await conn.end();
}
run();
