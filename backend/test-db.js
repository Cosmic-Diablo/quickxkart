const mysql = require('mysql2/promise');
async function run() {
    const passwords = ['', 'password', 'root', 'admin', '1234', '12345', '123456'];
    for(let p of passwords) {
        try {
            const conn = await mysql.createConnection({ host: '127.0.0.1', user: 'root', password: p });
            console.log("SUCCESS_NO_DB: " + p);
            process.exit(0);
        } catch(e) { 
            console.log("FAIL_NO_DB: " + p + " - " + e.message);
        }
    }
    console.log("FAILED ALL");
}
run();
