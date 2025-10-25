import axios from "axios";

function createShopifyClient() {
  return axios.create({
    baseURL: `https://${process.env.SHOPIFY_STORE}.myshopify.com/admin/api/${process.env.SHOPIFY_API_VERSION}/`,
    headers: {
      "X-Shopify-Access-Token": process.env.SHOPIFY_ACCESS_TOKEN,
      "Content-Type": "application/json",
    },
  });
}

export async function createShopifyProduct({ name, price, image_url }) {
  const shopify = createShopifyClient();

  const body = {
    product: {
      title: name,
      variants: [{ price }],
      images: image_url ? [{ src: image_url }] : undefined,
    },
  };

  const response = await shopify.post("products.json", body);
  return response.data.product;
}
