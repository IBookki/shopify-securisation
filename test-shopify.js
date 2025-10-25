import 'dotenv/config';
import axios from 'axios';

async function testShopify() {
  const url = `https://${process.env.SHOPIFY_STORE_URL}/admin/api/${process.env.SHOPIFY_API_VERSION}/products.json`;
  const headers = {
    'X-Shopify-Access-Token': process.env.SHOPIFY_ACCESS_TOKEN,
    'Content-Type': 'application/json'
  };

  try {
    console.log('🔍 Testing Shopify connection...');
    console.log('URL:', url);
    console.log('Token exists:', !!process.env.SHOPIFY_ACCESS_TOKEN);
    
    const response = await axios.get(url, { headers });
    console.log('✅ Shopify connection SUCCESS!');
    console.log('Products count:', response.data.products.length);
    
  } catch (error) {
    console.log('❌ Shopify connection FAILED:');
    console.log('Error:', error.response?.data || error.message);
    console.log('Status:', error.response?.status);
    
    if (error.response?.status === 401) {
      console.log('\n💡 Solution: Your access token is invalid or expired');
      console.log('   Please generate a new one following the steps above');
    }
  }
}

testShopify();