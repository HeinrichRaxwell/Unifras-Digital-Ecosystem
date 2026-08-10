const midtransClient = require('midtrans-client');
const crypto = require('crypto');
require('dotenv').config();

class MidtransService {
  constructor() {
    this.serverKey = process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-example';
    this.clientKey = process.env.MIDTRANS_CLIENT_KEY || 'SB-Mid-client-example';
    this.isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';

    this.snap = new midtransClient.Snap({
      isProduction: this.isProduction,
      serverKey: this.serverKey,
      clientKey: this.clientKey
    });
  }

  /**
   * 1. Generate Midtrans Snap QRIS Payment Invoice
   */
  async createTransactionInvoice(orderId, grossAmount, customerDetails, itemDetails) {
    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: Math.round(grossAmount)
      },
      customer_details: {
        first_name: customerDetails.name,
        email: customerDetails.email,
        phone: customerDetails.phone_number
      },
      item_details: itemDetails,
      credit_card: {
        secure: true
      },
      callbacks: {
        finish: 'https://ppob.domainanda.com/payment/finish',
        error: 'https://ppob.domainanda.com/payment/error'
      }
    };


    try {
      const transaction = await this.snap.createTransaction(parameter);
      return {
        token: transaction.token,
        redirect_url: transaction.redirect_url
      };
    } catch (error) {
      console.error('Midtrans Snap Error:', error.message);
      throw error;
    }
  }

  /**
   * 2. Verifikasi SHA512 Signature Key Webhook Midtrans (WAJIB DILAKUKAN!)
   * Formula resmi: SHA512(order_id + status_code + gross_amount + ServerKey)
   */
  verifySignature(orderId, statusCode, grossAmount, signatureKey) {
    const grossAmountStr = String(grossAmount);
    const payload = orderId + statusCode + grossAmountStr + this.serverKey;
    const calculatedSignature = crypto.createHash('sha512').update(payload).digest('hex');
    
    if (calculatedSignature === signatureKey) return true;

    // Fallback: If grossAmount came without decimals, try with .00 or without .00
    const altAmount = grossAmountStr.includes('.') ? parseFloat(grossAmountStr).toFixed(0) : parseFloat(grossAmountStr).toFixed(2);
    const altPayload = orderId + statusCode + altAmount + this.serverKey;
    const altSignature = crypto.createHash('sha512').update(altPayload).digest('hex');
    
    return altSignature === signatureKey;
  }

}

module.exports = new MidtransService();
