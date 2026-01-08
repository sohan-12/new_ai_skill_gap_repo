const http = require('http');

const data = JSON.stringify({
    email: 'admin@skillgap.com',
    password: 'admin123'
});

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/admin/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

console.log('🔍 Testing admin login endpoint...\n');

const req = http.request(options, (res) => {
    let responseData = '';

    res.on('data', (chunk) => {
        responseData += chunk;
    });

    res.on('end', () => {
        console.log('Status Code:', res.statusCode);
        console.log('Response:', responseData);

        if (res.statusCode === 404) {
            console.log('\n❌ ERROR: Admin route not found!');
            console.log('The backend server needs to be RESTARTED.');
            console.log('\nPlease:');
            console.log('1. Stop the backend (Ctrl+C)');
            console.log('2. Run: npm start');
        } else if (res.statusCode === 200) {
            console.log('\n✅ Admin login is working!');
        } else {
            console.log('\n⚠️  Unexpected response');
        }
    });
});

req.on('error', (error) => {
    console.error('❌ Error:', error.message);
    if (error.code === 'ECONNREFUSED') {
        console.log('\nBackend server is not running on port 5000!');
    }
});

req.write(data);
req.end();
