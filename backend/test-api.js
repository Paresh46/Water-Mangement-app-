const axios = require('axios');

async function testAPI() {
  try {
    const res = await axios.get('http://localhost:5000/');
    console.log('Root endpoint test:', res.data);

    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@water.com',
      password: 'password123'
    });
    console.log('Login endpoint test:', loginRes.data.success ? 'SUCCESS' : 'FAILED');
    console.log('Token received:', loginRes.data.token ? 'YES' : 'NO');
  } catch (err) {
    console.error('Test failed:', err.message);
  }
}

testAPI();
