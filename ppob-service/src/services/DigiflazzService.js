const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

class DigiflazzService {
  constructor() {
    this.username = process.env.DIGIFLAZZ_USERNAME || 'user_sandbox';
    this.apiKey = process.env.DIGIFLAZZ_API_KEY || 'dev-example-api-key';
    this.baseUrl = 'https://api.digiflazz.com/v1';
  }

  /**
   * Formula MD5 Signature Digiflazz: MD5(username + apiKey + ref_id / 'pricelist')
   */
  generateSignature(refId = '') {
    const raw = this.username + this.apiKey + refId;
    return crypto.createHash('md5').update(raw).digest('hex');
  }

  /**
   * 1. Ambil Katalogue Harga Produk Digiflazz
   */
  async getPriceList() {
    const sign = this.generateSignature('pricelist');
    try {
      const response = await axios.post(`${this.baseUrl}/price-list`, {
        cmd: 'prepaid',
        username: this.username,
        sign: sign
      });
      return response.data.data;
    } catch (error) {
      console.error('Digiflazz PriceList Error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * 2. Eksekusi Top-Up / Pembelian Produk Digital
   */
  async topUp(refId, buyerSkuCode, customerNo) {
    const sign = this.generateSignature(refId);
    try {
      const response = await axios.post(`${this.baseUrl}/transaction`, {
        username: this.username,
        buyer_sku_code: buyerSkuCode,
        customer_no: customerNo,
        ref_id: refId,
        sign: sign
      });
      return response.data.data;
    } catch (error) {
      console.error('Digiflazz TopUp Error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * 3. Cek Ulang Status Transaksi PPOB
   */
  async checkStatus(refId, buyerSkuCode, customerNo) {
    const sign = this.generateSignature(refId);
    try {
      const response = await axios.post(`${this.baseUrl}/transaction`, {
        username: this.username,
        buyer_sku_code: buyerSkuCode,
        customer_no: customerNo,
        ref_id: refId,
        sign: sign
      });
      return response.data.data;
    } catch (error) {
      if (error.response?.data?.data) {
        console.warn(`Digiflazz CheckStatus returned error payload for Ref ${refId}:`, JSON.stringify(error.response.data.data));
        return error.response.data.data;
      }
      console.error('Digiflazz CheckStatus Error:', error.response?.data || error.message);
      throw error;
    }
  }

}

module.exports = new DigiflazzService();
