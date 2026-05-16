const mysql = require('mysql2/promise');
(async () => {
  try {
    const conn = await mysql.createConnection('mysql://root:kira@127.0.0.1:3306/quickxkart');
    const [rows] = await conn.query('SELECT count(*) as count FROM Product WHERE slug LIKE "%shein%"');
    console.log(`Found ${rows[0].count} SHEIN products.`);
    const [rows2] = await conn.query('SELECT name, slug FROM Product WHERE slug LIKE "%shein%" LIMIT 10');
    console.log(rows2);
    await conn.end();
  } catch (err) {
    console.error(err);
  }
})();
