const https = require("https");
const { URLSearchParams } = require("url");

exports.handler = async function (event) {
  const query = event.queryStringParameters?.query;
  if (!query) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "query parameter is required" }),
    };
  }

  const params = new URLSearchParams({
    q: query,
    format: "json",
    limit: "1",
    addressdetails: "0",
  });
  const url = `https://nominatim.openstreetmap.org/search?${params}`;

  return new Promise((resolve) => {
    https
      .get(url, {
        headers: {
          "User-Agent": "netlify-nominatim-distance-app/1.0",
          Accept: "application/json",
        },
      }, (res) => {
        let data = "";

        res.on("data", (chunk) => {
          data += chunk;
        });

        res.on("end", () => {
          resolve({
            statusCode: res.statusCode,
            headers: { "Content-Type": "application/json" },
            body: data,
          });
        });
      })
      .on("error", (error) => {
        resolve({
          statusCode: 502,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ error: error.message }),
        });
      });
  });
};
