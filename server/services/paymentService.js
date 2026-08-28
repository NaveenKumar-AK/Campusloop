/**
 * CampusLoop Payment & Escrow Service (Sandbox / Test Gateway)
 * Simulates online payment verification, escrow holding, and automated helper payouts.
 */

const crypto = require('crypto');

/**
 * Generate a unique transaction ID
 */
function generateTransactionId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomStr = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TXN-CA-${timestamp}-${randomStr}`;
}

/**
 * Validate payment request payload
 * @param {number} itemCost 
 * @param {number} incentive 
 * @param {number} clientTotal 
 * @returns {boolean}
 */
function validatePaymentAmount(itemCost, incentive, clientTotal) {
  const expectedTotal = Number(itemCost) + Number(incentive);
  return Number(clientTotal) === expectedTotal;
}

/**
 * Simulate Sandbox Payment Processing
 * @param {Object} paymentDetails 
 * @returns {Promise<Object>}
 */
async function processSandboxPayment({
  task,
  requester,
  helper,
  itemCost,
  incentive,
  paymentMethod = 'UPI',
  upiId,
  cardNumber
}) {
  const totalAmount = Number(itemCost) + Number(incentive);

  // Simulate payment gateway network latency
  await new Promise((resolve) => setTimeout(resolve, 500));

  // If mock payment test fails for card ending in 0000 or specific fail test UPI
  if (upiId === 'fail@upi' || (cardNumber && cardNumber.endsWith('0000'))) {
    return {
      success: false,
      error: 'Payment declined by test bank simulator. Please try another payment method.'
    };
  }

  const transactionId = generateTransactionId();
  const paymentReference = `PAY_REF_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  return {
    success: true,
    transactionId,
    paymentReference,
    paymentGateway: 'CampusLoop Pay Sandbox (UPI / NetBanking)',
    paymentMethod,
    itemCost,
    incentive,
    totalAmount,
    status: 'HELD_IN_ESCROW',
    message: 'Online payment authorized successfully. Funds are held in escrow until delivery is confirmed.'
  };
}

/**
 * Simulate Sandbox Refund
 */
async function processSandboxRefund(transaction) {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    success: true,
    refundId: `REF_${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    refundAmount: transaction.totalAmount,
    status: 'REFUNDED',
    message: `₹${transaction.totalAmount} refunded to requester via original payment method.`
  };
}

module.exports = {
  generateTransactionId,
  validatePaymentAmount,
  processSandboxPayment,
  processSandboxRefund
};
